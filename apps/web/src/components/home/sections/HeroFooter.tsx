import LayoutContainer from "@/components/LayoutContainer";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import {
  FaFacebook,
  FaInstagram,
  FaYoutube,
  FaLinkedin,
  FaWhatsapp,
} from "react-icons/fa";

export default function HeroFooter() {
  const socialIcons = [
    { icon: <FaFacebook size={20} />, link: "https://facebook.com" },
    { icon: <FaLinkedin size={20} />, link: "https://linkedin.com" },
    { icon: <FaYoutube size={20} />, link: "https://youtube.com" },
    { icon: <FaInstagram size={20} />, link: "https://instagram.com" },
    { icon: <FaWhatsapp size={20} />, link: "https://wa.me/13987542656" },
  ];

  return (
    <footer className="w-full px-20 py-20 bg-black text-white flex items-center justify-between">
      <LayoutContainer className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Image
            src="/images/logos/logo-dark.svg"
            width={200}
            height={200}
            alt="footer"
            className="flex items-center justify-center"
          />
        </div>
        <div className="flex mt-auto gap-4">
          <Button variant="ghost" asChild>
            <a
              href="https://wa.me/13987542656"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 "
            >
              <FaWhatsapp
                size={30}
                className="w-10 h-10 flex items-center justify-center bg-black text-white rounded-sm hover:bg-gray-100 transition"
              />
              <span className="text-xl justify-end">(13) 98754-2656</span>
            </a>
          </Button>

          {socialIcons.slice(0, -1).map((item, i) => (
            <a
              key={i}
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 flex items-center justify-center bg-black text-white rounded-sm hover:bg-gray-100 transition"
            >
              {item.icon}
            </a>
          ))}
        </div>
      </LayoutContainer>
    </footer>
  );
}
