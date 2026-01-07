"use client";

import { useState } from "react";
import { ChevronDown, Instagram, Twitter, Facebook } from "lucide-react";

const footerSections = [
    {
        title: "Strido",
        links: [
            { label: "About Us", href: "#" },
            { label: "Careers", href: "#" },
            { label: "Blog", href: "#" }
        ]
    },
    {
        title: "Product",
        links: [
            { label: "Features", href: "#" },
            { label: "Pricing", href: "#" },
            { label: "Integrations", href: "#" }
        ]
    },
    {
        title: "Resources",
        links: [
            { label: "Documentation", href: "#" },
            { label: "Help Center", href: "#" },
            { label: "Status", href: "#" }
        ]
    },
    {
        title: "Legal",
        links: [
            { label: "Privacy Policy", href: "#" },
            { label: "Terms of Service", href: "#" }
        ]
    }
];

export function Footer() {
    const [openSection, setOpenSection] = useState<string | null>(null);

    const toggleSection = (title: string) => {
        setOpenSection(openSection === title ? null : title);
    };

    return (
        <footer className="py-12 md:py-24 border-t border-zinc-100 dark:border-white/10 bg-white dark:bg-black transition-colors duration-300">
            <div className="container mx-auto px-6">
                <div className="flex flex-col md:grid md:grid-cols-4 md:gap-16 mb-16 md:mb-24">
                    {footerSections.map((section) => (
                        <div key={section.title} className="border-b md:border-none border-zinc-100 dark:border-white/5 md:space-y-6">
                            <button
                                onClick={() => toggleSection(section.title)}
                                className="w-full py-4 md:py-0 flex items-center justify-between md:block group"
                            >
                                <h4 className="font-black text-sm md:text-xl text-black dark:text-white tracking-widest md:tracking-tighter uppercase transition-colors">
                                    {section.title}
                                </h4>
                                <ChevronDown className={`h-4 w-4 text-zinc-400 transition-transform duration-300 md:hidden ${openSection === section.title ? "rotate-180" : ""}`} />
                            </button>

                            <div className={`overflow-hidden transition-all duration-300 ease-in-out md:max-h-none ${openSection === section.title ? "max-h-48 opacity-100 mb-4" : "max-h-0 opacity-0 md:opacity-100"}`}>
                                <ul className="space-y-4 text-xs font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 pt-2 md:pt-0">
                                    {section.links.map((link) => (
                                        <li key={link.label}>
                                            <a href={link.href} className="hover:text-black dark:hover:text-white transition-colors block py-1 md:py-0">
                                                {link.label}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="pt-12 border-t border-zinc-100 dark:border-white/5 flex flex-col md:flex-row justify-between items-center gap-8 text-center md:text-left">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400 dark:text-zinc-500 order-2 md:order-1">
                        © {new Date().getFullYear()} Strido Inc. Premium Footwear POS.
                    </p>
                    <div className="flex gap-6 order-1 md:order-2">
                        <div className="h-10 w-10 bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-white/5 rounded-[1rem] hover:bg-black dark:hover:bg-white hover:text-white dark:hover:text-black transition-all cursor-pointer flex items-center justify-center text-zinc-400 dark:text-zinc-600">
                            <Instagram className="h-4 w-4" />
                        </div>
                        <div className="h-10 w-10 bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-white/5 rounded-[1rem] hover:bg-black dark:hover:bg-white hover:text-white dark:hover:text-black transition-all cursor-pointer flex items-center justify-center text-zinc-400 dark:text-zinc-600">
                            <Twitter className="h-4 w-4" />
                        </div>
                        <div className="h-10 w-10 bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-white/5 rounded-[1rem] hover:bg-black dark:hover:bg-white hover:text-white dark:hover:text-black transition-all cursor-pointer flex items-center justify-center text-zinc-400 dark:text-zinc-600">
                            <Facebook className="h-4 w-4" />
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}
