'use client'
import { Popover, PopoverContent, PopoverTrigger } from "@components/common/shadcn/popover";
import { Button } from "@components/common/shadcn/button";
import { useState } from "react";
import { Plus, Smile } from "lucide-react";
import { useSelector } from "react-redux";
import { RootState } from "@redux/store";
import { useChatChannel } from "@customhook";
import { useChatEventEmitter } from "@context";
const EMOJI_OPTIONS = ["😂", "❤️", "👍", "👎", "😮", "😢", "😡", "🎉", "🔥", "💯"];

interface ChatMessageReactionsSelectorProps {
    messageId: string;
    onEmojiSelected: (param: { userId: string; reaction: string; }[]) => void
}
export function ChatMessageReactionsSelector({ onEmojiSelected, messageId }: ChatMessageReactionsSelectorProps) {
    const authenInfo = useSelector((state: RootState) => state.authentication.data);
    const chatInfoType = useSelector((state: RootState) => state.chatInfo.data.chatType);
    const chatInfoId = useSelector((state: RootState) => state.chatInfo.data.chatId);
    
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const { chatChannel } = useChatChannel();
    const { onReactMessage } = useChatEventEmitter(chatChannel);

    const handleReactMessage = (reaction: string) => {
        onReactMessage({
            // case 1:1
            payload: {
                userId: authenInfo.user.username,
                messageId: messageId,
                reaction: reaction,
                chatType: chatInfoType,
                chatId: chatInfoId
            },
            cb: (reactions) => {
                onEmojiSelected(reactions.reactions);
            }
        });
        setShowEmojiPicker(false);
    };

    return (
        <Popover open={showEmojiPicker} onOpenChange={setShowEmojiPicker}>
            <PopoverTrigger asChild>
                <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 w-7 p-0 rounded-full hover:bg-muted/80 transition-all duration-200 hover:scale-105 flex items-center justify-center"
                >
                    <Plus className="h-3 w-3" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-3" align="start">
                <div className="flex items-center gap-2 mb-3">
                    <Smile className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Add reaction</span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                    {EMOJI_OPTIONS.map((emoji) => (
                        <Button
                            key={emoji}
                            variant="ghost"
                            size="sm"
                            className="h-10 w-10 p-0 rounded-lg hover:bg-muted transition-all duration-200 hover:scale-110 flex items-center justify-center"
                            onClick={() => handleReactMessage(emoji)}
                        >
                            <span className="text-lg leading-none text-center flex items-center justify-center">{emoji}</span>
                        </Button>
                    ))}
                </div>
            </PopoverContent>
        </Popover>

    )
}