'use client'
import { Button } from "@components/common/shadcn/button";
import { useRouter } from 'next/navigation'

const Page = () => {
    const router = useRouter();
    return (
        <div>
            <h2>Something went wrong!</h2>
            <Button
            onClick={(e) => {
                router.push('/chat');
            }}
            >
                Try again
            </Button>
        </div>
    )
}

export default Page;