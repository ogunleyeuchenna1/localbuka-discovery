# Buka Guide

A restaurant discovery app with 60 fictional Nigerian restaurants. The React interface reads from an Express API and a local SQLite database. Mobile-friendly React web is used because the development machine had no configured Android emulator. Restaurant initials serve as image placeholders.

## Run locally

1. Install Node.js 26 and npm. The project was tested with Node 26.13.1.
2. From the repository root run `npm ci`.
3. Run `npm start`. This builds the frontend and starts the API on the same origin. Open http://127.0.0.1:4173.
4. Run `npm test` in another terminal. The tests create an independent in-memory database.
5. To try reviews, open a restaurant, create a demo account and submit a star rating and comment. Accounts and reviews persist locally in the ignored discovery.sqlite file. Reloading the browser requires signing in again.

## Try the API

```sh
curl "http://127.0.0.1:4173/api/restaurants?q=suya&cuisine=Suya,Jollof&price=2&rating=3&open=1&sort=delivery&page=1"
curl "http://127.0.0.1:4173/api/restaurants/1"
curl "http://127.0.0.1:4173/api/restaurants?price=99"
```

The list returns `items` and `next` (the next page number or null). Each page contains up to 12 records. Cuisine selections match any selected cuisine. Other filters must all match. Search checks name, description and cuisine. The API also accepts `diet` as an exact dietary label. Sort choices are rating, delivery and price.

The second request on a fresh installation returns:

```json
{"id":1,"name":"Yaba Ember Yard","cuisine":"Suya","description":"Pepper-rubbed beef with sliced onions in Yaba.","price":2,"rating":3.6,"minutes":22,"diet":"High protein","open":1,"image":"placeholder","reviews":[]}
```

The third request returns HTTP 400 and `{"error":"Invalid numeric value"}`. An unknown restaurant returns HTTP 404.

Send JSON with email and password to `POST /api/signup` or `POST /api/login`. Both return a token. To post a review, send `{"stars":5,"comment":"Loved the seasoning."}` to `POST /api/restaurants/1/reviews` with an Authorization header containing Bearer followed by a space and the token. Success returns HTTP 201 with the new review. Missing or expired credentials return HTTP 401.

## Mobile walkthrough

Search for rice and apply the Jollof filter.

![Search results and removable Jollof filter](docs/search.png)

Clear the filters and scroll. The list requests another page as the last visible row approaches.

![Scrolling the paginated restaurant list](docs/scroll.png)

Open a restaurant, sign in, and submit a review. The new review appears immediately after the server confirms it.

![Review visible after submission](docs/review.png)

See [engineering reflection](docs/reflection.md).
