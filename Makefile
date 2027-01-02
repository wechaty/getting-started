# Shortcuts for the npm commands in package.json.
.PHONY: all install bot lint test

all: install bot

install:
	npm install

bot:
	npm start

lint:
	npm run lint

test:
	npm test
