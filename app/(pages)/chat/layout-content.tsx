'use server'
import { Header } from "@components/layout/header";
import { Sidebar } from "@components/layout/sidebar";
import { ReduxContext, SocketProvider } from "@context";
import { CookieActions, AuthActions } from "@actions";
import { JwtDecoded } from "@utility";
import { ChatComponentProvider } from "@components/chat/chat-context";
import { getNotificationByReceiverId } from "@service/server";
import { Contact, Friend, Group, INotification } from "@models/service";
import { redirect } from "next/navigation";
import { getContactsByUsername } from "actions/users.actions";

export default async function LayoutContent({ children }: { children: React.ReactNode }) {
  try {
    const token = await CookieActions.getCookie("token");
    console.log('Token: ', token);
    let decoded: JwtDecoded | null = null;
    let notifications: INotification[] = [];
    const contacts: Contact[] = [];

    if (token) {
      decoded = await AuthActions.authenticateToken(token);
      if (decoded) {

        const getNotifications = async () => {
          return await getNotificationByReceiverId({
            receiverId: decoded!.username
          }).then((res) => {
            if (res.status === 200 && res.responseBody) {
              notifications = res.responseBody;
            } else {
              notifications = [];
            }
          })
        };

        const getGroupContacts = async () => {
          try {
            const result = await getContactsByUsername({
              username: decoded!.username,
              contactType: 'group'
            });
            if (result.success && result.responseBody) {
              contacts.push(...result.responseBody);
            }
          } catch (error) {

          }
        };

        const getUserContacts = async () => {
          try {
            const result = await getContactsByUsername({
              username: decoded!.username,
              contactType: 'user'
            });
            if (result.success && result.responseBody) {
              contacts.push(...result.responseBody);
            }
          } catch (error) {

          }
        };


        await Promise.all([
          getNotifications(),
          getUserContacts(),
          getGroupContacts()
        ]);
      }
    }

    return (
      <div className="flex h-screen bg-slate-50">
        <ChatComponentProvider>
          {decoded ? (
            <ReduxContext
              jwtDecoded={decoded}
              notifications={notifications}
              contacts={contacts}
            >

              <SocketProvider
                token={token}>
                <div className="flex-1 flex flex-col overflow-hidden">
                  <Header />

                  <main className="flex-1 container mx-auto px-4 py-6 overflow-auto">
                    <div className="grid md:grid-cols-3 gap-6 h-[calc(100vh-12rem)]">
                      <div className="md:col-span-1 h-full">
                        <Sidebar />
                      </div>

                      <div className="md:col-span-2 h-full">
                        {children}
                      </div>
                    </div>
                  </main>

                  {/* <AppFooter /> */}
                </div>
              </SocketProvider>

            </ReduxContext>
          ) : (
            <></>
          )}
        </ChatComponentProvider>
      </div >
    );
  } catch (error) {
    console.error("Caught inside Layout:", error);
    redirect('/error');
  }
}
