# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-07-02

### Added
- Sliced and integrated Swiper banner and detail collection endpoints (#4).
- Added level parameters support to the spin, dashboard, and level prize/rewards pages (#3).
- Added localized translations for "EXP Rewards" cards (#3).
- Implemented dynamic dashboard grids and the prize-by-level list page (#1).
- Added dedicated email entry page flow.
- Configured `.github/release.yml` for automated GitHub Release Notes generation.

### Changed
- Refactored the gacha redirection flow to be character-first (#1).
- Migrated global states and redirection parameters to Pinia stores (#1).
- Updated API endpoint configurations and meta URLs in `.env.example`.

### Fixed
- Adjusted Swiper carousel height to auto and resolved layout spacing for pagination dots (#4).
- Resized the header logo to fit smaller screens and fixed spin layout (#2).
- Resolved double-spin event triggers (#1).
- Corrected spin loading animation durations (#1).
- Implemented character avatar image fallbacks when assets are missing (#1).
- Added reset logic after page bounce-scroll on iOS webviews (#1).
- Resolved video autoplay issues in in-app/external browsers (#1).
- Adjusted point indicator layout, dynamic font sizes, and 2-digit points display (#1).

### Removed
- Cleaned up unused image and video assets to optimize bundle size (#1).
- Added pull request templates (`.github/pull_request_template.md`) to standardise code reviews (#2).
