import { ChatComponent } from "@components/chat/chat.component";
import { Card, CardContent } from "@components/common/shadcn/card";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Chat – My App",
  };
}

export const dynamic = 'force-dynamic';

const Page = () => {

    return (
        <>
            <Card className="h-full">
                <CardContent className="p-0 h-full">
                    <ChatComponent
                    />
                </CardContent>
            </Card>
        </>
    )
}

export default Page