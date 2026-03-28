import "./globals.css";
import { getServerSession } from "next-auth";
import SessionProvider from "./components/SessionProvider";

export const metadata = {
  title: "TaskFlow",
  description: "Gerencie suas tarefas com estilo",
};

export default async function RootLayout({ children }) {
  const session = await getServerSession();

  return (
    <html lang="pt-BR">
      <body className="bg-gray-950 text-white">
        <SessionProvider session={session}>
          {children}
        </SessionProvider>
      </body>
    </html>
  );
}