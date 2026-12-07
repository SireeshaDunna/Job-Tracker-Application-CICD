# Job Application Tracker

A personal application desk for tracking companies, roles, application dates, interview progress and notes. Add, edit, delete, search and filter applications. Stage totals update after each saved change.

## Run in VS Code on Windows

Install and start Docker Desktop with Linux containers. Open the extracted project folder containing compose.yaml in VS Code. In the PowerShell terminal run:

    Copy-Item .env.example .env
    code .env

Enter two different long random alphanumeric passwords in the blank fields and save. Start the stack:

    docker compose up --build -d

Open http://localhost:8080. The first build downloads Maven, npm and container dependencies. If the API is still starting, use Retry. Inspect startup with docker compose logs -f api. To stop, run docker compose down. MySQL retains records in the applications volume. Keep the original .env for later starts.

## Project layout

- web/ contains the HTML entry page, React and JavaScript UI, CSS, Vite build and Nginx proxy.
- api/ contains the Java 21 Spring Boot REST controller, validation, Spring Data JPA repository and MySQL mapping.
- compose.yaml builds and runs the web, API and database containers. Only the frontend port is published, on loopback.
- deploy/ contains the Ansible inventory example and deployment playbook.
- .github/workflows/ci.yml builds the stack and exercises create, read, update and delete on pushes and pull requests.

## API

GET and POST /api/applications list and create records. GET, PUT and DELETE /api/applications/{id} read, replace and delete a record. POST returns 201 and DELETE returns 204. Use Content-Type application/json for writes.

    {"company":"Example Labs","role":"Security Intern","appliedOn":"2026-12-07","stage":"Applied","notes":"Follow up next week"}

Stages are Applied, Interview, Offer and Rejected. Company, role, date and stage are required.

## Deploy with Ansible

Use Linux or WSL with ansible-core installed as the control machine. The target Linux server needs SSH access, Python 3, sudo, Docker Engine with Compose v2, and network access for the build. Run from the extracted project root with your configured .env:

    cp deploy/inventory.example.ini deploy/inventory.ini

Edit deploy/inventory.ini with the actual server and username. Then run:

    ansible-playbook -i deploy/inventory.ini deploy/site.yml --ask-become-pass

The playbook copies the application, starts Compose and checks the API. The tracker is single-user and has no login. To use the remote deployment, run the following on your computer, replacing the SSH destination:

    ssh -N -L 8081:127.0.0.1:8080 ubuntu@your-server.example

Open http://localhost:8081 while the tunnel is active.

## Publish to the empty GitHub repository

From the extracted folder containing compose.yaml, use your own GitHub account in the VS Code terminal:

    git init -b main
    git add .
    git commit -m "Add full-stack job application tracker"
    git remote add origin https://github.com/SireeshaDunna/Job-Tracker-Application-CICD.git
    git push -u origin main

The .gitignore excludes .env and your inventory. Check the Actions tab for the integration build after pushing.
