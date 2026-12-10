# NorBid | Semester Project 2

NorBid is a responsive student auction application developed as part of Semester Project 2 at Noroff.

The application allows students to create auctions, place bids using virtual credits, and manage their profiles. Visitors can browse, search and filter auctions without being registered.

## Live application

https://norbid.netlify.app/

## Features

### Visitors

- Browse available auctions
- Search and filter auctions
- View auction details and bid history
- Register with a Noroff student email address

### Registered users

- Log in and log out
- View available credits
- Create, edit and delete own auctions
- Place bids on other users' auctions
- View personal listings and bids
- Update profile bio, avatar and banner

## Technologies

- HTML5
- Vanilla JavaScript
- Bootstrap 5
- Sass
- Vite
- Noroff Auction API v2
- ESLint
- Prettier

## Installation

Clone the repository:

```bash
git clone https://github.com/stigjoran/semester-project-2.git
```

Navigate to the project directory:

```bash
cd semester-project-2
```

Install dependencies:

```bash
npm install
```

Create a `.env` file based on `.env.example` and configure the Noroff API base URL and API key.

Start the development server:

```bash
npm run dev
```

## Available scripts

| Command                | Description                  |
| ---------------------- | ---------------------------- |
| `npm run dev`          | Start the development server |
| `npm run build`        | Create a production build    |
| `npm run preview`      | Preview the production build |
| `npm run lint`         | Check JavaScript with ESLint |
| `npm run format`       | Format files with Prettier   |
| `npm run format:check` | Check code formatting        |

## Design and project management

The application was designed in Figma with a shared style guide and desktop and mobile layouts.

GitHub Projects, issues, feature branches and pull requests were used to organise and track the development process.

- Figma design: https://www.figma.com/design/gzySWPmIp8tL2nT5GXGo4T/NorBid---SP2?node-id=9-23&t=HSwIOfgxRiGRKNuh-1
- Kanban board: https://github.com/users/stigjoran/projects/10/views/1?system_template=kanban
- Project roadmap: https://github.com/users/stigjoran/projects/10/views/4?system_template=kanban&sortedBy%5Bdirection%5D=asc&sortedBy%5BcolumnId%5D=441284293

## Testing

The application's main user flows were manually tested, including authentication, searching, filtering, pagination, profile management, auction management and bidding.

Lighthouse testing was performed on the deployed homepage on December 8, 2026.

| Category       | Desktop | Mobile |
| -------------- | ------- | ------ |
| Performance    | 94      | 61     |
| Accessibility  | 100     | 100    |
| Best Practices | 100     | 100    |
| SEO            | 100     | 100    |

Mobile performance is affected by large external images provided through auction listings.

## Deployment

The application is hosted on Netlify and automatically deployed from the main branch.

## Author

Stig Jøran Andersen

Front-end Development, Noroff

Semester Project 2 – 2026
