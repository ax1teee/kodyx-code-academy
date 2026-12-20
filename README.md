# Kodyx Code Academy

Ты senior full-stack разработчик и UI/UX-дизайнер. Создай с нуля веб-платформу Kodyx для обучения программированию с нуля на Next.js (App Router, TypeScript strict, Tailwind CSS, Framer Motion, Lucide, Zustand).
Стиль и дизайн (главный приоритет):
Ультра-минимализм + «свечение и парение» уровня Linear / Vercel / Raycast. Тёмная тема по умолчанию (#07070B) + плавный переключатель на светлую. Мягкие градиентные световые пятна (aurora orbs) на фоне, glassmorphism карточки с тонкой градиентной границей, follow-cursor spotlight при наведении, лёгкая левитация и 3D-наклон (tilt), магнитные кнопки, плавные анимации Framer Motion (60 FPS, с учётом prefers-reduced-motion). Шрифты: Inter + JetBrains Mono. Все тексты на русском (через i18n-структуру с заделом под английский).
На этом этапе реализуй:
1. Архитектуру папок (features/, components/, lib/, content/) и общую навигацию (Navbar + переключатель темы + кнопка входа/профиля).
2. Главную страницу (Landing): крупный hero-заголовок с живой демонстрацией (анимированный редактор кода, печатающийся сам), блок «Выбери язык» и «Выбери направление» (интерактивные сетки с логотипами и свечением), блок «Как это работает» (4 шага), анимированная статистика, отзывы и финальный CTA.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/e1dd535e-80fc-4bab-85ef-70cb36fb9cda).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
