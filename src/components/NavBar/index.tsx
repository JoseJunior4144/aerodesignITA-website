'use client'

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Button from '../Button';
import styles from './index.module.css';

export default function NavBar() {
    const pathname = usePathname();

    return (
        <nav className={styles.navbar}>
            <div className={styles.top}>
                <div className={styles.topBackground}>
                    <Image
                        src="/lev2015/vermelhinho.jpg"
                        alt="Background Image"
                        style={{objectFit:'cover', objectPosition:'100% 70%'}}
                        decoding="sync"
                        priority={true}
                        fill
                    />
                </div>
                <div className={styles.topLogoContainer}>
                    <div className={styles.topLogoLayout3}>
                        <div className={styles.topLogoLayout2}>
                            <div className={styles.topLogoLayout1}>
                                <Link href="/">
                                    <img src="/logos/aerobranco.png" className={styles.topLogo} loading="eager"/>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className={styles.bottom}>
                <div className={styles.bottomLogoContainer}>
                    <Link target="_blank" href="https://ita.br" className={styles.bottomLogoContainer}>
                        <img src="/logos/ita.png" className={styles.bottomLogo} decoding="sync" loading="eager" />
                    </Link>
                </div>
                <div className={styles.bottomNav}>
                    {/* Só entram no menu as páginas prontas. Sobre, Competição, Galeria, Membros,
                        Apoio/Patrocínio, Blog e Contato saíram em 18/12/2026 por estarem "Em construção"
                        (o Blog nem tinha página). Voltam uma a uma, quando tiverem conteúdo. */}
                    <Link href='/' className={`${pathname === '/' ? styles.bottomNavIconsActual : styles.bottomNavIcons}`}>Início</Link>
                    <Link href='/vaquinha' className={styles.bottomNavDestaque}>Vaquinha</Link>
                </div>
            </div>
        </nav>
    );
}
