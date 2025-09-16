import { ContactsSidebar } from "./contact-sidebar.layout";

export const Sidebar = () => {
  try {
    
    return (
      <ContactsSidebar
      />
    )
  } catch (error) {
    console.log("Sidebar error: ", error);
    return (
      <div>
        Sidebar error: {(error as any).message}
      </div>
    )
  }
}
