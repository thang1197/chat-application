'use client'
import { Avatar, AvatarFallback, AvatarImage } from "@components/common/shadcn/avatar"
import { Button } from "@components/common/shadcn/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@components/common/shadcn/dropdown-menu"
import { RootState } from "@redux/store"
import { ChevronDown, LogOut, Settings, User } from "lucide-react"
import { useSelector } from "react-redux"

export default function UserInformation() {
    const autheninfo = useSelector((state: RootState) => state.authentication.data);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'online': return 'bg-green-500'
            case 'away': return 'bg-yellow-500'
            case 'busy': return 'bg-red-500'
            case 'offline': return 'bg-gray-400'
            default: return 'bg-gray-400'
        }
    }

    const getStatusText = (status: string) => {
        return status.charAt(0).toUpperCase() + status.slice(1)
    }


    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center space-x-3 hover:bg-gray-50 px-3 py-2 h-auto">
                    <div className="relative">
                        <Avatar className="h-8 w-8">
                            <AvatarImage src={"/placeholder.svg"} alt={autheninfo.user.username} />
                            <AvatarFallback className="bg-blue-500 text-white text-sm">
                                {autheninfo.user.username.split(' ').map(n => n[0]).join('').toUpperCase()}
                            </AvatarFallback>
                        </Avatar>
                        <div className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white ${getStatusColor('online')}`} />
                    </div>
                    <div className="hidden md:block text-left">
                        <div className="text-sm font-medium text-gray-900">{autheninfo.user.username}</div>
                        <div className="text-xs text-gray-500 flex items-center">
                            <span className={`inline-block w-2 h-2 rounded-full mr-1 ${getStatusColor('online')}`} />
                            {getStatusText('online')}
                        </div>
                    </div>
                    <ChevronDown className="h-4 w-4 text-gray-400" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                    <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium">{autheninfo.user.username}</p>
                        <p className="text-xs text-gray-500">{autheninfo.user.username}</p>
                    </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem>
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-red-600">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Sign out</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}