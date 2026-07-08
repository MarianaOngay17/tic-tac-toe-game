# Frontend Mentor - Tic Tac Toe solution

Solution to the  [Tic Tac Toe challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/tic-tac-toe-game-Re7ZF_E2v).

## Overview

### The challenge

Users should be able to:

- View the optimal layout for the game depending on their device's screen size
- See hover states for all interactive elements on the page
- Play the game either solo vs the computer or multiplayer against another person
- **Bonus 1**: Save the game state in the browser so that it’s preserved if the player refreshes their browser
- **Bonus 2**: Instead of having the computer randomly make their moves, try making it clever so it’s proactive in blocking your moves and trying to win


## Screenshot

New Game

![alt text](newGame.png)

Board

![alt text](board.png)

Win

![alt text](win.png)

Tied

![alt text](tied.png)


### Comandos

SASS

    npm install
    npm install -g sass
    sass scss/styles.scss css/styles.css
    sass --watch scss:css

AI

    npm init -y
    npm install express cors dotenv @google/generative-ai
    

LOCAL

    node js/server.mjs

LOCAL NETLIFY

    npm install -g netlify-cli
    netlify dev

## Author

- Website - Mariana Ongay Ortiz
- Frontend Mentor - [@MarianaOngay17](https://www.frontendmentor.io/profile/MarianaOngay17)
