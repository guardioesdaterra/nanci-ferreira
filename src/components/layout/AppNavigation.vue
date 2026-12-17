<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useEventListener, useMediaQuery, useRafFn, useResizeObserver, useScrollLock, useWindowSize } from '@vueuse/core'
import { Home, User, Building2, Instagram, Camera, Crown, Megaphone, Leaf, Flame, BookOpen } from 'lucide-vue-next'
import { getImagePath } from '@/data/nanci-data'

const mobileMenuOpen = defineModel<boolean>({ required: true })
const isDesktop = useMediaQuery('(min-width: 72rem)')
const header = ref<HTMLElement | null>(null)
const bottomNav = ref<HTMLElement | null>(null)
const menuButton = ref<HTMLButtonElement | null>(null)
const main = ref<HTMLElement | null>(null)
const headerHeight = ref(0)
const documentHeight = ref(0)
const activeSection = ref('hero')
const { height } = useWindowSize()
const y = ref(0)
const scrolled = computed(() => y.value > 50)
const root = document.documentElement
const scrollLock = useScrollLock(root)
const scrollProgress = computed(() => {
  const max = documentHeight.value - height.value
  return max > 0 ? Math.min(100, Math.max(0, (y.value / max) * 100)) : 0
})

const navItems = [
  { href: '#hero', label: 'Início', icon: Home },
  { href: '#sobre', label: 'Sobre', icon: User },
  { href: '#linhagem', label: 'Linhagem', icon: Leaf },
  { href: '#territorio', label: 'Território', icon: Flame },
  { href: '#metodo', label: 'Método', icon: BookOpen },
  { href: '#lideranca', label: 'Liderança', icon: Crown },
  { href: '#marcha', label: 'Marcha 2025', icon: Megaphone },
  { href: '#galeria', label: 'Galeria', icon: Camera },
  { href: '#organizacoes', label: 'Parcerias', icon: Building2 },
]

function updateActiveSection() {
  // Use a line below the fixed header rather than a fraction of each section.
  // A tall section can never reach some IntersectionObserver thresholds.
  const line = headerHeight.value + 20
  activeSection.value = navItems.find(({ href }) => {
    const rect = document.getElementById(href.slice(1))?.getBoundingClientRect()
    return rect && rect.top <= line && rect.bottom > line
  })?.href.slice(1) ?? ''
}

function measureBars() {
  headerHeight.value = Math.ceil(header.value?.getBoundingClientRect().height ?? 0)
  root.style.setProperty('--site-header-height', `${headerHeight.value}px`)
  const bottomHeight = Math.ceil(bottomNav.value?.getBoundingClientRect().height ?? 0)
  root.style.setProperty('--site-bottom-nav-height', `${bottomHeight}px`)
  updateActiveSection()
}

useResizeObserver([header, bottomNav], measureBars)
useResizeObserver(main, () => {
  documentHeight.value = root.scrollHeight
  updateActiveSection()
})
const { resume: scheduleScrollUpdate } = useRafFn(() => {
  y.value = window.scrollY
  updateActiveSection()
}, { immediate: false, once: true })
useEventListener(window, ['scroll', 'hashchange'], scheduleScrollUpdate, { passive: true })
watch(height, scheduleScrollUpdate, { flush: 'post' })
watch(mobileMenuOpen, (open) => { scrollLock.value = open }, { flush: 'sync' })
watch(isDesktop, (desktop) => { if (desktop) mobileMenuOpen.value = false })

onMounted(async () => {
  main.value = document.querySelector('main')
  measureBars()
  // An initial fragment can be processed before Vue has created its target.
  await nextTick()
  const target = document.getElementById(window.location.hash.slice(1))
  target?.scrollIntoView({ behavior: 'instant' })
  scheduleScrollUpdate()
})
onBeforeUnmount(() => {
  root.style.removeProperty('--site-header-height')
  root.style.removeProperty('--site-bottom-nav-height')
})

function closeMenu(restoreFocus: boolean) {
  if (!mobileMenuOpen.value) return
  mobileMenuOpen.value = false
  if (restoreFocus) menuButton.value?.focus()
}

function followMenuLink(event: MouseEvent, href: string) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
  closeMenu(false)
  // Preserve the default anchor action, including history. Put keyboard focus
  // at the destination after the background is no longer inert.
  void nextTick(() => document.getElementById(href.slice(1))?.focus({ preventScroll: true }))
}

useEventListener(window, 'keydown', (event: KeyboardEvent) => {
  if (event.key === 'Escape' && mobileMenuOpen.value) {
    event.preventDefault()
    closeMenu(true)
  }
})

const isActive = (href: string) => activeSection.value === href.slice(1)
</script>

<template>
  <!-- Desktop Header -->
  <header
    v-if="isDesktop"
    ref="header"
    class="fixed top-0 left-0 right-0 z-50 border border-transparent py-[clamp(0.75rem,1.2vw,1rem)] transition-colors duration-300"
    :class="scrolled ? 'glass' : 'bg-transparent'"
  >
    <div class="progress-bar" :style="{ width: `${scrollProgress}%` }" />
    
    <div class="max-w-7xl mx-auto px-[clamp(0.75rem,1.5vw,1rem)] flex items-center justify-between">
      <a href="#hero" class="flex shrink-0 items-center gap-[clamp(0.5rem,1vw,0.75rem)] group">
        <div class="rounded-full border border-emerald-500/20 p-[clamp(0.125rem,0.25vw,0.125rem)] group-hover:scale-105 transition-transform" style="width: clamp(2rem, 3.5vw, 2.5rem); height: clamp(2rem, 3.5vw, 2.5rem);">
          <div class="w-full h-full rounded-full overflow-hidden bg-forest-950">
            <img :src="getImagePath('/dita-logo-web.webp')" alt="" width="40" height="40" class="w-full h-full object-cover" />
          </div>
        </div>
        <span class="font-bold text-base whitespace-nowrap">
          <span class="text-white">Nanci</span>
          <span class="text-emerald-400"> Ferreira</span>
        </span>
      </a>

      <nav aria-label="Navegação principal" class="flex items-center gap-[clamp(0.125rem,0.3vw,0.25rem)]">
        <a
          v-for="item in navItems"
          :key="item.href"
          :href="item.href"
          class="nav-link"
          :class="isActive(item.href) ? 'nav-link-active' : ''"
          :aria-current="isActive(item.href) ? 'location' : undefined"
        >
          {{ item.label }}
          <span v-if="isActive(item.href)" class="nav-indicator" />
        </a>

        <a
          href="https://www.instagram.com/dita22067/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Instagram"
          class="ml-[clamp(0.5rem,1vw,0.625rem)] rounded-full border border-white/10 flex items-center justify-center hover:scale-110 transition-transform"
          style="width: clamp(1.75rem, 3vw, 2.25rem); height: clamp(1.75rem, 3vw, 2.25rem);"
        >
          <Instagram class="text-white" style="width: clamp(0.875rem, 1.5vw, 1rem); height: clamp(0.875rem, 1.5vw, 1rem);" />
        </a>
      </nav>
    </div>
  </header>

  <!-- Mobile Header -->
  <header v-else ref="header" class="fixed top-0 left-0 right-0 z-50 glass py-[clamp(0.5rem,1vw,0.75rem)] px-[clamp(0.75rem,1.5vw,1rem)] mobile-header">
    <div class="flex items-center justify-between">
      <a href="#hero" class="flex items-center gap-[clamp(0.375rem,0.8vw,0.5rem)]" @click="mobileMenuOpen && followMenuLink($event, '#hero')">
        <div class="rounded-full border border-emerald-500/20 p-[clamp(0.125rem,0.25vw,0.125rem)]" style="width: clamp(1.75rem, 3.5vw, 2rem); height: clamp(1.75rem, 3.5vw, 2rem);">
          <div class="w-full h-full rounded-full overflow-hidden bg-forest-950">
            <img :src="getImagePath('/dita-logo-web.webp')" alt="" width="40" height="40" class="w-full h-full object-cover" />
          </div>
        </div>
        <span class="font-bold text-fluid-sm">
          <span class="text-white">Nanci</span>
          <span class="text-emerald-400"> Ferreira</span>
        </span>
      </a>

      <button
        ref="menuButton"
        type="button"
        :aria-expanded="mobileMenuOpen"
        aria-controls="mobile-navigation"
        class="hamburger-btn size-11 relative rounded-2xl flex items-center justify-center border border-white/[0.08] transition-all duration-300"
        :class="mobileMenuOpen ? 'bg-white/[0.08] border-white/[0.15] scale-95' : 'bg-white/[0.04] hover:bg-white/[0.08] hover:border-white/[0.12]'"
        @click="mobileMenuOpen = !mobileMenuOpen"
        aria-label="Menu"
      >
        <span class="hamburger-lines" :class="{ open: mobileMenuOpen }">
          <span />
          <span />
          <span />
        </span>
      </button>
    </div>

    <div class="progress-bar" :style="{ width: `${scrollProgress}%` }" />

    <!-- Keep the links next to the disclosure button in keyboard order. -->
    <nav v-show="mobileMenuOpen" id="mobile-navigation" aria-label="Navegação principal"
      class="mobile-menu absolute inset-x-0 top-full bg-[#090909] backdrop-blur-xl flex flex-col gap-1 px-4 py-3"
    >
        <a
          v-for="(item, i) in navItems"
          :key="item.href"
          :href="item.href"
          class="menu-item flex items-center gap-[clamp(0.75rem,1.5vw,1rem)] px-[clamp(1rem,2.5vw,1.25rem)] py-[clamp(0.75rem,1.5vw,0.875rem)] rounded-2xl transition-all duration-300"
          :class="isActive(item.href) ? 'bg-emerald-500/[0.12] text-emerald-400 border border-emerald-500/20' : 'text-white/70 hover:bg-white/[0.05] border border-transparent'"
          :style="{ animationDelay: `${i * 40}ms` }"
          :aria-current="isActive(item.href) ? 'location' : undefined"
          @click="followMenuLink($event, item.href)"
        >
          <div class="rounded-xl flex items-center justify-center"
               style="width: clamp(1.75rem, 3.5vw, 2rem); height: clamp(1.75rem, 3.5vw, 2rem);"
               :class="isActive(item.href) ? 'bg-emerald-500/15' : 'bg-white/[0.06]'">
            <component :is="item.icon" class="size-fluid-icon" />
          </div>
          <span class="font-medium text-fluid-sm">{{ item.label }}</span>
        </a>

        <div class="h-px bg-white/[0.06] my-[clamp(0.375rem,0.8vw,0.5rem)]" />

        <a
          href="https://www.instagram.com/dita22067/"
          target="_blank"
          rel="noopener noreferrer"
          class="menu-item flex items-center gap-[clamp(0.75rem,1.5vw,1rem)] px-[clamp(1rem,2.5vw,1.25rem)] py-[clamp(0.75rem,1.5vw,0.875rem)] rounded-2xl text-pink-400 hover:bg-white/[0.05] border border-transparent transition-all duration-300"
          :style="{ animationDelay: `${navItems.length * 40}ms` }"
        >
          <div class="rounded-xl flex items-center justify-center bg-pink-500/10"
               style="width: clamp(1.75rem, 3.5vw, 2rem); height: clamp(1.75rem, 3.5vw, 2rem);">
            <Instagram class="size-fluid-icon" />
          </div>
          <span class="font-medium text-fluid-sm">Instagram</span>
        </a>
    </nav>
  </header>

  <!-- Mobile Bottom Navigation -->
  <nav v-if="!isDesktop" ref="bottomNav" :inert="mobileMenuOpen" aria-label="Atalhos"
    class="fixed bottom-0 left-0 right-0 z-40 glass safe-bottom border-t border-emerald-500/10"
    :class="{ 'opacity-50': mobileMenuOpen }">
    <div class="grid grid-cols-6 items-stretch gap-px px-0.5 py-1">
      <a
        v-for="item in navItems.slice(0, 5)"
        :key="item.href"
        :href="item.href"
        class="shortcut transition-colors"
        :class="isActive(item.href) ? 'text-emerald-400 bg-emerald-500/10' : 'text-white/60'"
        :aria-current="isActive(item.href) ? 'location' : undefined"
      >
        <component :is="item.icon" style="width: clamp(1.125rem, 2.2vw, 1.25rem); height: clamp(1.125rem, 2.2vw, 1.25rem);" />
        <span class="shortcut-label font-medium">{{ item.label }}</span>
      </a>

      <a
        href="https://www.instagram.com/dita22067/"
        target="_blank"
        rel="noopener noreferrer"
        class="shortcut text-pink-400"
      >
        <Instagram style="width: clamp(1.125rem, 2.2vw, 1.25rem); height: clamp(1.125rem, 2.2vw, 1.25rem);" />
        <span class="shortcut-label font-medium">Social</span>
      </a>
    </div>
  </nav>
</template>

<style scoped>
.progress-bar {
  @apply absolute bottom-0 left-0 h-0.5 bg-emerald-500/60;
  transition: width 0.15s ease-out;
}

.nav-link {
  @apply relative whitespace-nowrap rounded-full text-sm font-medium text-white/70 transition-colors;
  padding: 0.5rem clamp(0.4rem, 0.9vw, 0.75rem);
}

.nav-link:hover {
  @apply text-white bg-white/5;
}

.nav-link-active {
  @apply text-emerald-400 bg-emerald-500/10;
}

.nav-indicator {
  @apply absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 bg-emerald-500 rounded-full;
}

/* Hamburger animated lines */
.hamburger-lines {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: clamp(0.25rem, 0.5vw, 0.3125rem);
  width: clamp(1rem, 1.8vw, 1.125rem);
  height: clamp(1rem, 1.8vw, 1.125rem);
}

.hamburger-lines span {
  display: block;
  width: 100%;
  height: clamp(1px, 0.2vw, 1.5px);
  background: white;
  border-radius: clamp(6.25rem, 10vw, 6.25rem);
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  transform-origin: center;
}

.hamburger-lines span:nth-child(1) {
  width: 100%;
}
.hamburger-lines span:nth-child(2) {
  width: 75%;
}

.hamburger-lines.open span:nth-child(1) {
  transform: translateY(clamp(0.325rem, 0.65vw, 0.40625rem)) rotate(45deg);
}
.hamburger-lines.open span:nth-child(2) {
  opacity: 0;
  transform: scaleX(0);
}
.hamburger-lines.open span:nth-child(3) {
  width: 100%;
  transform: translateY(clamp(-0.325rem, -0.65vw, -0.40625rem)) rotate(-45deg);
}

.mobile-header {
  padding-top: calc(0.5rem + env(safe-area-inset-top));
}

.mobile-menu {
  height: calc(100vh - var(--site-header-height) - var(--site-bottom-nav-height));
  height: calc(100dvh - var(--site-header-height) - var(--site-bottom-nav-height));
  overflow-y: auto;
  overscroll-behavior-y: contain;
}

.mobile-menu > * {
  flex-shrink: 0;
}

.shortcut {
  @apply min-h-11 min-w-0 flex flex-col justify-center items-center rounded-lg;
}

.shortcut-label {
  font-size: clamp(0.5625rem, 2.9vw, 0.75rem);
  overflow-wrap: anywhere;
  text-align: center;
}

/* Staggered menu item entrance */
.menu-item {
  animation: menuSlideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) both;
}

@keyframes menuSlideIn {
  from {
    opacity: 0;
    transform: translateX(clamp(-0.75rem, -1.5vw, -0.75rem));
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}
</style>
