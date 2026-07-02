# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-07-02

### Added
- Integrated banner detail collection endpoints and sliced the banner Swiper carousel component.
- Added level parameters support to the spin, dashboard, and level prize/rewards pages.
- Added localized translations for "EXP Rewards" cards.
- Implemented dynamic dashboard grids and the prize-by-level list page.
- Added dedicated email entry page flow and custom tap/click interactive state feedback.
- Added pull request templates (`.github/pull_request_template.md`) to standardise code reviews.
- Configured `.github/release.yml` for automated GitHub Release Notes generation.

### Changed
- Refactored the gacha redirection flow to be character-first.
- Migrated global states and redirection parameters to Pinia stores.
- Updated API endpoint configurations and meta URLs in `.env.example`.

### Fixed
- Adjusted Swiper carousel height to auto and resolved layout spacing for pagination dots.
- Resolved double-spin event triggers.
- Corrected spin loading animation durations.
- Implemented character avatar image fallbacks when assets are missing.
- Added reset logic after page bounce-scroll on iOS webviews.
- Resolved video autoplay issues in in-app/external browsers.
- Adjusted point indicator layout, dynamic font sizes, and 2-digit points display.
- Resized the header logo to fit smaller screens.

### Removed
- Cleaned up unused image and video assets to optimize bundle size.
