"use client";

import Link from "next/link";
import Image from "next/image";
import { LinkedInBadge } from "@/components/linkedin-link";

export default function Footer() {
  return (
    <footer className="darkbg">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-4 gap-8 text-center md:text-left">
        <div className="col-span-1 md:col-span-2">
          <div className="flex items-center justify-center md:justify-start gap-2">
            <Image src="/LogoElvarra.png" alt="Elvarra" width={64} height={64} className="rounded-lg bg-transparent overflow-hidden"/>
            <span className="font-semibold tracking-tight text-white">Elvarra</span>
          </div>
          <p className="text-sm text-white mt-4 max-w-prose">
              Vous avez les chantiers. Nous vous apportons les compétences pour les piloter.
          </p>
          <div className="mt-5 flex justify-center md:justify-start">
            <LinkedInBadge />
          </div>
          <p className="text-xs text-blue-100 mt-4">© {new Date().getFullYear()} Elvarra. Tous droits réservés.</p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white">Liens</h4>
          <ul className="mt-4 space-y-2 text-sm text-blue-100">
            <li><Link href="/fonctionnement-tarifs" className="hover:text-white transition-colors">Tarifs</Link></li>
            <li><Link href="/renfort-travaux-alternative-recrutement" className="hover:text-white transition-colors">Recrutement ou externalisation ? </Link></li>
            <li><Link href="/ressources" className="hover:text-white transition-colors">Ressources</Link></li>
            <li><Link href="/contact" className="hover:text-white transition-colors">Contact</Link></li>
            <li><Link href="/a-propos" className="hover:text-white transition-colors">A propos</Link></li>
            <li><Link href="/donneurs-ordre-appels-offres" className="hover:text-white transition-colors">Donneur d&apos;Ordres Appels d&apos;offres </Link></li>
            <li><Link href="/etudes-conseil-amo" className="hover:text-white transition-colors">Etudes, Conseils, AMO</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-white">Prestations</h4>
          <ul className="mt-4 space-y-2 text-sm text-blue-100">
            <li><Link href="/prestations/chef-de-chantier-externalise" className="hover:text-white transition-colors">Chef de chantier externalisé</Link></li>
            <li><Link href="/prestations/charge-d-affaires-externalise" className="hover:text-white transition-colors">Chargé d&apos;affaires externalisé</Link></li>
            <li><Link href="/prestations/conducteur-de-travaux-externalise" className="hover:text-white transition-colors">Conducteur de travaux externalisé</Link></li>
          </ul>
        </div>

        
      </div>
      <div className="mx-auto max-w-7xl h-[1px] bg-blue-300"></div>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 text-center text-sm text-blue-100">
        <Link href="https://www.oxelya.com" className="hover:text-white transition-colors">Made By Oxelya</Link>
      </div>
    </footer>
  );
}