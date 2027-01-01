Express.js, REST, API built with typescript

server serves as a BackEnd of the System and Client serves as a FrontEnd

=> Dependencies
- Server: express, cors, typescript, tsx

=> Setup commands

Server:
    mkdir server
    cd server

    npm init -y
    npm pkg set type=module
    npm pkg set scripts.dev="tsx watch src/index.ts"

    npm install express@5 cors
    npm install -D typescript@5.8 tsx @types/express @types/cors @types/node@22
    npm install dotenv@17 zod@4
    npm pkg set scripts.typecheck="tsc --noEmit" scripts.build="tsc" scripts.start="node dist/index.js"

Git Hub

echo "# Barangay-Document-Request-System" >> README.md
git init
git add README.md
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/erick8922/Barangay-Document-Request-System.git
git push -u origin main

git remote add origin https://github.com/erick8922/Barangay-Document-Request-System.git
git branch -M main
git push -u origin main