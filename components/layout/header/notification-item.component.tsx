"use client"

import { useState } from "react"
import { Card, CardContent } from "@components/common/shadcn/card"
import { Button } from "@components/common/shadcn/button"
import { Avatar, AvatarFallback, AvatarImage } from "@components/common/shadcn/avatar"
import { Badge } from "@components/common/shadcn/badge"
import { X, Users, Check, UserPlus, Heart, MessageCircle, Bell } from 'lucide-react'
import { Contact, INotification } from "@models/service"
import { useDispatch } from "react-redux"
import { useUserEventEmitter } from "@context"
import { updateNotificationsStatus } from "@redux/slices/notification.slices"
import { Socket } from "socket.io-client"
import { useSelector } from "react-redux"
import { RootState } from "@redux/store"
import { RelationshipAction } from "@models/common"
import { addContact } from "@redux/slices/contacts.slices"

interface NotificationItemProps {
    notification: INotification
    socket: Socket | undefined
}

export default function NotificationItem({ notification, socket }: NotificationItemProps) {
    console.log('Notification: ', notification);
    // Initial Redux Context
    const authenInfo = useSelector((state: RootState) => state.authentication.data);

    const [isVisible, setIsVisible] = useState(true)

    const { onRelationshipAction } = useUserEventEmitter(socket);
    const dispatch = useDispatch();

    const handleRelationshipAction = ({ notification, action }: { notification: INotification, action: RelationshipAction }) => {
        onRelationshipAction({
            relationshipAction: {
                user: {
                    username: authenInfo.user.username,
                    role: authenInfo.user.role
                },
                relationship: {
                    username: notification.senderId,
                    role: "USER"
                },
                action: action,
                notificationId: notification._id
            },
            cb: (contact: unknown) => {
                dispatch(updateNotificationsStatus([
                    {
                        _id: notification._id,
                        status: "READ"
                    }
                ]))
                dispatch(addContact(contact as Contact));
            }
        })
    };

    const getIcon = (type: string) => {
        switch (type) {
            case "relationship":
                return <UserPlus className="h-4 w-4" />
            case "like":
                return <Heart className="h-4 w-4" />
            case "comment":
                return <MessageCircle className="h-4 w-4" />
            default:
                return <Bell className="h-4 w-4" />
        }
    }

    const getIconColor = (type: string) => {
        switch (type) {
            case "relationship":
                return "text-blue-500 bg-blue-50"
            case "like":
                return "text-red-500 bg-red-50"
            case "comment":
                return "text-green-500 bg-green-50"
            default:
                return "text-gray-500 bg-gray-50"
        }
    }

    if (!isVisible) return null

    return (
        <div
            key={notification._id}
            className={`p-3 mx-3 mb-1 rounded-lg transition-all duration-200 hover:bg-gray-50 ${notification.status === 'UNREAD' ? 'bg-blue-50/50 border-l-2 border-blue-500' : 'bg-white'
                }`}
        >
            <div className="flex items-start gap-2">
                <div className="relative">
                    <Avatar className="h-8 w-8 ring-1 ring-white shadow-sm">
                        <AvatarImage src={"/placeholder.svg"} alt={notification.senderId} />
                        <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-xs font-medium">
                            {notification.senderId.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                    </Avatar>
                    <div className={`absolute -bottom-0.5 -right-0.5 p-0.5 rounded-full ${getIconColor(notification.type)}`}>
                        {getIcon(notification.type)}
                    </div>
                </div>

                <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-1">
                        <div className="flex-1">
                            <div className="flex items-center gap-1 mb-0.5">
                                <h3 className="font-medium text-gray-900 text-xs">{notification.notification}</h3>
                                {notification.status === 'UNREAD' && (
                                    <div className="h-1.5 w-1.5 bg-blue-500 rounded-full"></div>
                                )}
                            </div>
                            <p className="text-xs text-gray-600 leading-relaxed">{notification.notification}</p>
                            <p className="text-xs text-gray-400 mt-0.5">{notification.createdDate.toString()}</p>
                        </div>
                    </div>

                    {notification.type === "TN02" && notification.status === 'UNREAD' && (
                        <div className="flex gap-1.5 mt-2">
                            <Button
                                size="sm"
                                onClick={() => handleRelationshipAction({
                                    notification: notification,
                                    action: RelationshipAction.ACCEPT
                                })}
                                className="flex-1 h-7 text-xs bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-sm"
                            >
                                <Check className="h-2.5 w-2.5 mr-1" />
                                Accept
                            </Button>
                            <Button
                                size="sm"
                                variant="outline"
                                 onClick={() => handleRelationshipAction({
                                    notification: notification,
                                    action: RelationshipAction.REJECT
                                })}
                                className="flex-1 h-7 text-xs hover:bg-gray-50 border-gray-200"
                            >
                                Decline
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

// const [notifications, setNotifications] = useState([
//     {
//         id: 1,
//         type: "relationship",
//         title: "New relationship request",
//         message: "thanglh1 wants to connect with you",
//         username: "thanglh1",
//         avatar: "/placeholder.svg?height=40&width=40",
//         time: "2 min ago",
//         unread: true
//     },
//     {
//         id: 2,
//         type: "like",
//         title: "New like on your post",
//         message: "sarah_dev and 12 others liked your recent post",
//         username: "sarah_dev",
//         avatar: "/placeholder.svg?height=40&width=40",
//         time: "5 min ago",
//         unread: true
//     },
//     {
//         id: 3,
//         type: "comment",
//         title: "New comment",
//         message: "alex_code commented on your project",
//         username: "alex_code",
//         avatar: "/placeholder.svg?height=40&width=40",
//         time: "1 hour ago",
//         unread: false
//     }
// ])
