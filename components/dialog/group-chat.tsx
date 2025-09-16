"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@components/common/shadcn/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@components/common/shadcn/dialog"
import { Input } from "@components/common/shadcn/input"
import { Label } from "@components/common/shadcn/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@components/common/shadcn/select"
import { Textarea } from "@components/common/shadcn/textarea"
import { Plus, Mail, User, Shield } from "lucide-react"

interface AddMemberDialogProps {
    open: boolean,
    setOpen: () => void
};

export default function AddMemberDialog({ open, setOpen }: AddMemberDialogProps) {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        role: "",
        message: "",
    })

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        // Handle form submission here
        console.log("Inviting member:", formData)
        // Reset form
        setOpen();
        setFormData({ name: "", email: "", role: "", message: "" })
    }

    const handleInputChange = (field: string, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }))
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <User className="h-5 w-5" />
                        Add Team Member
                    </DialogTitle>
                    <DialogDescription>
                        Invite a new member to join your project team. They'll receive an email invitation.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="name" className="flex items-center gap-2">
                                <User className="h-4 w-4" />
                                Full Name
                            </Label>
                            <Input
                                id="name"
                                placeholder="Enter full name"
                                value={formData.name}
                                onChange={(e) => handleInputChange("name", e.target.value)}
                                required
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="email" className="flex items-center gap-2">
                                <Mail className="h-4 w-4" />
                                Email Address
                            </Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="Enter email address"
                                value={formData.email}
                                onChange={(e) => handleInputChange("email", e.target.value)}
                                required
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="role" className="flex items-center gap-2">
                                <Shield className="h-4 w-4" />
                                Role
                            </Label>
                            <Select value={formData.role} onValueChange={(value) => handleInputChange("role", value)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a role" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="viewer">Viewer</SelectItem>
                                    <SelectItem value="editor">Editor</SelectItem>
                                    <SelectItem value="admin">Admin</SelectItem>
                                    <SelectItem value="owner">Owner</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="message">Personal Message (Optional)</Label>
                            <Textarea
                                id="message"
                                placeholder="Add a personal message to the invitation..."
                                value={formData.message}
                                onChange={(e) => handleInputChange("message", e.target.value)}
                                rows={3}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setOpen()}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={!formData.name || !formData.email || !formData.role}>
                            Send Invitation
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
