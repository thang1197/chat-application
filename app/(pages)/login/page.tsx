"use client"
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from 'next/navigation'
import { useLoading } from "@customhook";
import { AuthActions } from "@actions";
import { LoginInfo } from "@models/auth";
import { ResponseApi } from "@models/api";
import { HttpError, HttpStatusCode } from '@exception';
import Link from "next/link";
import { GithubIcon, Mail } from "lucide-react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@components/common/shadcn/card";
import { Input } from "@components/common/shadcn/input";
import { Button } from "@components/common/shadcn/button";
import { Separator } from "@components/common/shadcn/separator";
import { Label } from "@components/common/shadcn/label";
import { LoadingOverlay } from "@components/common/loading";
import { getFingerPrint } from 'fingerprint-utility';

export interface LoginResponsInfo {
    username: string,
    role: string,
    token: string
};

const Page = () => {
    const { loading, startFetching, errorFetching } = useLoading<HttpError>();
    const [deviceId, setDeviceId] = useState<string>('');
    const [loginResponse, setLoginResponse] = useState<ResponseApi | null>(null);
    const refInputOtp = useRef<HTMLInputElement[]>([]);
    const router = useRouter();

    //==================================================== LOGIN ====================================
    const [loginDTO, setLoginDTO] = useState<LoginInfo>({
        username: "",
        password: "",
        provider: 'webapp'
    });

    const handleChangeLogin = (e: React.ChangeEvent<HTMLInputElement>) => {
        setLoginDTO((prev) => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    };

    const handleLogin = async () => {
        try {
            const result: ResponseApi | null = await startFetching<ResponseApi>(async () => await AuthActions.login(loginDTO, deviceId));
            setLoginResponse(result);
            console.log('Result login: ', result);
            if (result && result.status == HttpStatusCode.OK) {
                router.push("/chat");
            }
        } catch (error) {
            console.log('Error login: ', error);
        }
    }

    const ErrorLogin = useMemo(() => {
        if (errorFetching) {
            return (
                <p className="text-center font-bold text-red-600">
                    {errorFetching.message || "An error occurred, please try again later."}
                </p>
            );
        }
        if (loginResponse && loginResponse.status !== HttpStatusCode.OK) {
            // Case error http unauthorized
            if (loginResponse.status === HttpStatusCode.UNAUTHORIZED) {
                if (loginResponse.responseBody.errorCode === 'USER_LOGGED_IN_FROM_ANOTHER_DEVICE') {
                    return (
                        <Fragment>
                            <p className="text-center font-bold text-red-600 text-sm">
                                You are logged in from another device. Please type the otp from your email.
                            </p>
                            <div className="flex justify-center items-center">
                                {new Array(6).fill(0).map((_, index) => {
                                    return (
                                        <input
                                            ref={(el) => {
                                                if (el) refInputOtp.current[index] = el;
                                            }}
                                            key={index}
                                            className="border border-gray-500 rounded-md h-[35px] w-[35px] mx-1 text-center text-[18px] font-mono"
                                            type="text"
                                            pattern="[0-9]*"
                                            inputMode="numeric"
                                            maxLength={1}
                                            onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                                                const pattern = /^[0-9]$/;
                                                if (!pattern.test(e.key) && e.key !== 'Backspace') {
                                                    e.preventDefault();
                                                }
                                                if (e.key === 'Backspace' && !e.currentTarget.value && refInputOtp.current[index - 1]) {
                                                    refInputOtp.current[index - 1].focus();
                                                }
                                            }}
                                            onChange={async (e: React.ChangeEvent<HTMLInputElement>) => {
                                                if (e.target.value.length === 1) {
                                                    if (index < 5) {
                                                        refInputOtp.current[index + 1].focus();
                                                    }

                                                    if(index === 5){
                                                        const result = await startFetching(async() => await AuthActions.verifyOTP({
                                                            otp: refInputOtp.current.map(input => input.value).join(''),
                                                            username: loginDTO.username,
                                                            deviceId: deviceId
                                                        }));
                                                        if (result && result.status === HttpStatusCode.OK) {
                                                            setLoginResponse(result);
                                                            router.push("/chat");
                                                        } else {
                                                            setLoginResponse(result);
                                                            console.error('Error verifying OTP: ', result?.responseBody.message || 'Unknown error');
                                                        }
                                                        console.log('Result verify OTP: ', result);
                                                    }
                                                }
                                            }}
                                        />
                                    );
                                })}
                            </div>

                        </Fragment>
                    );
                }
            }
            return (
                <p className="text-center font-bold text-red-600">
                    {loginResponse.responseBody.message || "An error occurred, please try again later."}
                </p>
            );
        }

        return null;
    }, [errorFetching, loginResponse?.status]);

    useEffect(() => {
        if (window) {
            getFingerPrint({
                algorithm: 'SHA-256',
                username: loginDTO.username
            }).then((id) => {
                setDeviceId(id);
            })
        }
    }, [loginDTO.username])

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4 md:p-8">
            <Card className="mx-auto w-full max-w-md overflow-hidden sm:shadow-xl">
                <div className="flex justify-center pt-6">
                    <div className="h-12 w-12 rounded-full bg-primary/10 p-2">
                        <Mail className="h-8 w-8 text-primary" />
                    </div>
                </div>
                <CardHeader className="space-y-1 text-center">
                    <CardTitle className="text-2xl font-bold">Welcome back</CardTitle>
                    <CardDescription>Enter your email and password to sign in to your account</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" placeholder="name@example.com"
                            type="text"
                            name="username"
                            value={loginDTO.username} onChange={handleChangeLogin} />
                    </div>
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <Label htmlFor="password">Password</Label>
                            <Link href="/forgot-password" className="text-xs text-primary hover:underline">
                                Forgot password?
                            </Link>
                        </div>
                        <Input id="password" type="password"
                            name="password"
                            value={loginDTO.password} onChange={handleChangeLogin} />
                    </div>

                    {/* Handle error login component */}
                    {ErrorLogin}

                    <Button type="submit" className="w-full"
                        onClick={async () => {
                            await handleLogin();
                        }}>
                        Sign in
                    </Button>
                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <Separator className="w-full" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                        <Button variant="outline" className="w-full">
                            <GithubIcon className="mr-2 h-4 w-4" />
                            GitHub
                        </Button>
                        <Button variant="outline" className="w-full">
                            <a href="/api/auth/google">
                                Google
                            </a>
                        </Button>
                    </div>
                </CardContent>
                <CardFooter className="flex flex-wrap items-center justify-center gap-1 text-sm text-muted-foreground">
                    <span>Don&apos;t have an account?</span>
                    <Link href="/signup" className="text-primary underline-offset-4 hover:underline">
                        Sign up
                    </Link>
                </CardFooter>
            </Card>
            <LoadingOverlay
                isLoading={loading}
                text="Please wait data is processing..." />
        </div>
    )
}

export default Page;
