import type { Metadata } from "next";
import Script from "next/script";
import "./style.css";
export const metadata: Metadata = {
  title: "ДСК Гранит — дорожное строительство в Нижегородской области",
  description: "Дорожное строительство, содержание автодорог и производство асфальтобетона. Услуги и контакты ДСК Гранит.",
  icons: {icon: "/granit-icon.svg"}
};
export default function Layout({children}: Readonly<{children: React.ReactNode}>) {
  return <html lang="ru"><body>{children}{["three.min", "settings", "scene"].map(name => <Script key={name} src={`/crew/${name}.js`} strategy="beforeInteractive" />)}</body></html>;
}
