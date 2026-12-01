/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { SmoothScrollProvider } from './components/SmoothScrollProvider';
import { Navbar } from './components/Navbar';
import { ProductScene } from './components/ProductScene';
import { HeroSection } from './components/HeroSection';
import { ChocolateSection } from './components/ChocolateSection';
import { MarshmallowSection } from './components/MarshmallowSection';
import { PerfectStackSection } from './components/PerfectStackSection';
import { FinalAssemblySection } from './components/FinalAssemblySection';
import { ProductRevealSection } from './components/ProductRevealSection';
import { SectionNavigation } from './components/SectionNavigation';
import { TastingDrawer, type DrawerMode } from './components/TastingDrawer';
import { ChocolateCursor } from './components/ChocolateCursor';

export default function App() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<DrawerMode>('order');
  const [memberEmail, setMemberEmail] = useState<string | null>(null);

  const openDrawer = (mode: DrawerMode) => {
    setDrawerMode(mode);
    setDrawerOpen(true);
  };

  return (
    <SmoothScrollProvider>
      <div className="relative min-h-screen w-full bg-[#F5ECDC] text-[#331B10]">
        {/* Persistent fixed cream editorial navbar */}
        <Navbar
          onOpenAuth={() => openDrawer('auth')}
          memberEmail={memberEmail}
        />

        {/* Single persistent WebGL 3D stage spanning the entire scroll journey */}
        <ProductScene />

        {/* Continuous 6-section editorial scroll story */}
        <main>
          <HeroSection />
          <ChocolateSection />
          <MarshmallowSection />
          <PerfectStackSection />
          <FinalAssemblySection />
          <ProductRevealSection onOpenOrder={() => openDrawer('order')} />
        </main>

        {/* Minimal reference chrome: bottom pagination dots, right advance arrow, bottom-right concierge */}
        <SectionNavigation onOpenConcierge={() => openDrawer('order')} />

        {/* Interactive Tasting Box Reservation & Club Membership drawer */}
        <TastingDrawer
          open={drawerOpen}
          mode={drawerMode}
          onModeChange={setDrawerMode}
          onClose={() => setDrawerOpen(false)}
          memberEmail={memberEmail}
          onMemberSignIn={(email) => setMemberEmail(email)}
          onMemberSignOut={() => setMemberEmail(null)}
        />

        {/* Interactive chocolate-chip cursor & melted chocolate fluid trail */}
        <ChocolateCursor />
      </div>
    </SmoothScrollProvider>
  );
}
