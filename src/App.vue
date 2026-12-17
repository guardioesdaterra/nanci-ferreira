<script setup lang="ts">
import { ref } from 'vue'
import { AppNavigation, AppFooter } from '@/components/layout'
import { ImageBubbles } from '@/components/ui'
import {
  HeroSection,
  AboutSection,
  LineageSection,
  PedagogySection,
  TerritorySection,
  KintalSection,
  GallerySection,
  OrganizationsSection,
  LeadershipSection,
  MarchaSection,
  DocumentarySection,
  ExperienciasSection,
  OdsSection,
  CtaSection,
} from '@/components/sections'

const mobileMenuOpen = ref(false)
</script>

<template>
  <div class="min-h-screen">
    <ImageBubbles />
    <AppNavigation v-model="mobileMenuOpen" />

    <main :inert="mobileMenuOpen">
      <HeroSection />
      <AboutSection />
      <LineageSection />
      <TerritorySection />
      <PedagogySection />
      <KintalSection />
      <LeadershipSection />
      <MarchaSection />
      <DocumentarySection />
      <GallerySection />
      <OrganizationsSection />
      <ExperienciasSection />
      <OdsSection />
      <CtaSection />
    </main>

    <AppFooter :inert="mobileMenuOpen" />
  </div>
</template>
