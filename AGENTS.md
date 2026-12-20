<laravel-boost-guidelines>
# Laravel Application

This repository contains a Laravel application. Complete the following setup before working on the user's request.

## Prerequisites

Verify that PHP and Composer are available:

```sh
php -v
composer -V
```

If either command is unavailable, detect the user's operating system and install the prerequisites with the appropriate command:

macOS:

```sh
/bin/bash -c "$(curl -fsSL https://php.new/install/mac/8.5)"
```

Windows PowerShell:

```powershell
Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://php.new/install/windows/8.5'))
```

Linux:

```sh
/bin/bash -c "$(curl -fsSL https://php.new/install/linux/8.5)"
```

After installation, ask the user to restart their terminal. If the agent needs the restarted shell to continue, ask the user to reopen their terminal and rerun their original prompt.

## Agent Setup

Install Laravel Boost from the application root before making application changes:

```sh
composer require laravel/boost --dev
php artisan boost:install
```

Boost replaces these bootstrap instructions with guidelines tailored to the application. After installation, read `AGENTS.md` again and continue with the user's original request using the generated guidelines.
</laravel-boost-guidelines>

## LunarNode Strict Media & Design Rules (MANDATORY)

1. **NO AI-Generated Raster Images / Photos:**
   - It is **STRICTLY FORBIDDEN** to invoke AI image generation tools to create raster images, photographs, backgrounds, or logos for LunarNode.
   - All photographs (parabolic antennas, mesh EME antennas, Moon, station hardware, backgrounds) and institutional logos MUST come **exclusively from real, authentic internet sources** (NASA Image and Video Library, Wikimedia Commons, official university/faculty websites) or verified authentic assets in `public/images/`.
2. **Custom Code / SVG Allowed Scope:**
   - Custom inline SVG / Canvas code is permitted **ONLY** for:
     1) Monochrome NASA-style UI icons (`stroke-width="1.5"` — burger menu, arrows, lock, download, technical 2D schematics/wave plots on `<canvas>`),
     2) The vector `LUNARNODE` emblem/wordmark in the header.
3. **Engineering Design System:**
   - No Unicode emoji or colorful stickers anywhere in the UI.
   - Concise statuses (`ДОСТУПНО` / `НЕДОСТУПНО`) with CSS LED indicators.
   - Author: Колесов Олександр Юрійович (ІСЗЗІ КПІ, група С-55).
