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