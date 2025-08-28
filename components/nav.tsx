"use client";
import * as React from "react";
import { UserButton } from "@clerk/nextjs";
import { Github, Linkedin, Mail } from "lucide-react";
import { SiLeetcode } from "react-icons/si";
import { FaRegUserCircle } from "react-icons/fa";
const NavBar: React.FC = () => {
  return (
    <nav className="w-full flex items-center justify-between px-6 py-4 bg-slate-900 shadow-lg border-b border-slate-700">
      <div className="text-2xl font-bold text-slate-100">Bitshare</div>

      <div className="flex items-center space-x-6">
        {/* Social Icons */}
        <div className="flex space-x-4 mr-4">
          <a
            href="https://github.com/surajkumar0123"
            target="_blank"
            rel="noopener noreferrer"
            className="text-white hover:text-purple-400 transition-colors duration-300 transform hover:scale-110"
          >
            <Github size={22} color="white" />
          </a>
          <a
            href="https://linkedin.com/in/suraj-kumar-324b03256"
            target="_blank"
            rel="noopener noreferrer"
            className="text-white hover:text-blue-400 transition-colors duration-300 transform hover:scale-110"
          >
            <Linkedin size={22} color="white" />
          </a>
          <a
            href="mailto:surajkumar.sde@gmail.com"
            className="text-white hover:text-red-400 transition-colors duration-300 transform hover:scale-110"
          >
            <Mail size={22} color="white" />
          </a>
          <a
            href="https://leetcode.com/u/surajkr007/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-white hover:text-yellow-400 transition-colors duration-300 transform hover:scale-110"
          >
            <SiLeetcode size={22} color="white" />
          </a>
           <a
            href="https://surajkr.site"
            target="_blank"
            rel="noopener noreferrer"
            className="text-white hover:text-yellow-400 transition-colors duration-300 transform hover:scale-110"
          >
            <FaRegUserCircle size={22} color="white" />
          </a>
        </div>

        {/* User Button */}
        <UserButton
          appearance={{
            elements: {
              avatarBox: "w-10 h-10",
              userButtonPopoverCard: "bg-white border border-white",
              userButtonPopoverActions: "bg-white",
              userButtonPopoverActionButton:
                "text-white hover:bg-white hover:text-black",
              userButtonPopoverActionButtonText: "text-white",
              userButtonPopoverFooter: "bg-black border-t border-white",
            },
          }}
        />
      </div>
    </nav>
  );
};

export default NavBar;
