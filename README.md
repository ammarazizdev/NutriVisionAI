# NutriVision AI

**Scan your meal. AI calculates. Stay on track.**

NutriVision AI is a mobile food scanner. Point the camera at a meal and the AI identifies the food and estimates calories, protein, fats and carbs, along with a health score, in seconds.

![NutriVision AI app preview](docs/app-preview.png)

## Features

- 📸 **Snap & scan**: take a photo of any meal and get instant nutrition data
- 🔢 **Macro breakdown**: calories, protein, fats, carbs and portions per meal
- 💚 **Health score**: a 1–10 rating for every dish
- ✨ **Fix Result**: spotted a mistake? Tell the AI and it recalculates
- 📅 **Daily tracker**: calories left, macro progress bars and a weekly calendar
- 🕒 **Meal history**: recently logged meals with timestamps
- 👥 **Friends**: see what your friends are eating

## Tech Stack

| Layer    | Tech                                  |
| -------- | ------------------------------------- |
| Mobile   | React Native CLI (Android & iOS)      |
| Backend  | Node.js + Express                     |
| Database | MongoDB + Redis                       |
| AI       | Vision model for food recognition     |
| Dev      | Docker Compose, Mailpit (local email) |

## Quick Start

```bash
# Backend
docker compose up -d
cd backend && npm install && npm run dev

# Mobile (Android)
cd mobile && npm install
npx react-native run-android --active-arch-only
```

> Copy `.env.example` to `.env` and add your AI API key before running.

## Example Result

| Meal                                 | Calories | Protein | Fats | Carbs | Score |
| ------------------------------------ | -------- | ------- | ---- | ----- | ----- |
| Peach salad with corn and mozzarella | 350      | 12g     | 20g  | 50g   | 8/10  |
| Fresh poke bowl                      | 840      | 50g     | 12g  | 50g   | 7/10  |

## License

MIT © 2026 Ammar Aziz
