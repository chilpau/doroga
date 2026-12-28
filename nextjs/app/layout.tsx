import type { Metadata } from "next";
import "./style.css";
export const metadata: Metadata = {
  title: "ДСК Гранит — дорожное строительство в Нижегородской области",
  description: "Дорожное строительство, содержание автодорог и производство асфальтобетона. Услуги и контакты ДСК Гранит.",
  icons: {icon: "/granit-icon.svg"}
};
export default function Layout({children}: Readonly<{children: React.ReactNode}>) {
  return <html lang="ru"><body>{children}</body></html>;
}
