"use client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@components/common/shadcn/card";
import { useSelector } from "react-redux";
import { RootState } from "@redux/store";
import { ContactItem } from "./contact-item";


export const ContactsSidebar = () => {
  // const [selectChat, setSelectChat] = useState<"USER" | "GROUP">("USER");
  const {data: contacts, loading} = useSelector((state: RootState) => state.contacts);

  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">Contacts</CardTitle>
        <CardDescription>Select a user to message</CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        {/* {selectChat == "USER" && <ContactUsers />}
        {selectChat == "GROUP" && <ContactGroups />} */}
        {!loading ? contacts.map((item) => {
          return (
            <ContactItem
            key={item.chatId}
            contact={item} />
          )
        }): 
        <p>Loading</p>}
      </CardContent>
    </Card>
  )
}