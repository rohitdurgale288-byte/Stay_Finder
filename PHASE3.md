# StayFinder Phase 3

## Current architecture

The existing application is a React and Vite frontend with browser storage and sample listings. It has no MongoDB database, account service or authenticated REST API. The additions use that existing storage and routing.

## Features

- The map shares search filters with Explore. Listings with supplied coordinates appear as clickable markers. The owner listing form accepts actual latitude and longitude values.
- Search a location on the map or select a mapped property to get live Google Places suggestions. Categories include colleges, restaurants, cafés, hospitals, grocery stores and public transport. Results show straight line distance. Estimate drive requests a route distance and duration from Google.
- Property details also show nearby suggestions when coordinates are available. Owners can look up a full address and select the Google result to populate coordinates.
- Use my location on the map requests browser permission and searches Google Places for apartments within 3 km. It also lists nearby StayFinder flats with recorded coordinates. The device location stays in page state and is sent to Google for the nearby search.
- Comparison supports three listings, clearing, removal, saved history, differences and highlights. Missing charges and room counts are shown as unavailable. Monthly cost includes rent, maintenance and electricity when all are provided.
- StayFinder AI provides local rule based answers using the current listings and profile. It supports property searches, comparisons and basic expense calculations. Chat history lasts for the current page session.
- Roommate preferences are editable locally. A weighted matching function is available for integration with student profiles. Discovery and requests are unavailable until authenticated student accounts exist.
- A server side AI provider adapter and command line runner are available. The browser chat currently uses local rules.

## Google Maps setup

1. In Google Cloud, select the project used for Maps Platform and enable billing.
2. Enable Maps JavaScript API, Places API (New) and Routes API for that project.
3. Set `VITE_GOOGLE_MAPS_API_KEY` in `.env.local` to the Maps browser key. An optional `VITE_GOOGLE_MAP_ID` can replace the development map ID.
4. Restart Vite after changing environment values.
5. In For Owners, edit a listing and enter its actual coordinates. Sample listings have no coordinates and will not appear as markers until supplied.

The browser Maps key is used by the Google Maps JavaScript SDK and is visible to the browser. Do not put a private server credential in a `VITE_` variable. The configured key was rejected with `InvalidKeyMapError` during the latest live check. Live Places and route results remain unverified until a valid Maps key is configured.

Google documentation for [Places search](https://developers.google.com/maps/documentation/javascript/place-search), [nearby search](https://developers.google.com/maps/documentation/javascript/nearby-search) and [routes](https://developers.google.com/maps/documentation/javascript/routes/overview).

## AI provider setup

The optional OpenAI adapter reads `OPENAI_API_KEY` and `OPENAI_MODEL` from the server process environment. The model defaults to `gpt-4.1-mini`. It sends a question and public listing fields to the Responses API and resolves returned IDs against the supplied catalogue.

Run the local fallback without a provider.

~~~sh
npm run assistant -- "Find PGs with food and Wi-Fi"
~~~

With the environment variables set in the shell, explicitly request a live provider call.

~~~sh
npm run assistant -- "Find PGs with food and Wi-Fi" --live
~~~

The live call may incur provider charges. The CLI uses sample listings. The frontend chat is not connected to this provider.

## Models and endpoints

No MongoDB models or application REST endpoints were created. There is no existing database or authenticated API to extend. Local storage contains listing details, comparison selections, profiles and roommate preferences. The matching function operates on plain profile objects.

The map uses the Google Maps JavaScript SDK, Places search and Routes methods. The optional server adapter calls the OpenAI Responses endpoint. These are external services, not StayFinder REST endpoints.

## Files

New files include `src/PropertyMap.jsx`, `src/StayAssistant.jsx`, `src/RoommatePreferences.jsx`, `src/services/maps.js`, `src/services/listingSearch.js`, `src/services/propertyFacts.js`, `src/services/comparisonSelection.js`, `src/services/roommateMatch.js`, `src/services/stayAssistant.js`, `server/aiService.js`, `server/assistant-cli.js`, `tests/phase3.test.js` and this document.

Updated files include `src/Compare.jsx`, `src/Explore.jsx`, `src/Property.jsx`, `src/Matching.jsx`, `src/Dashboards.jsx`, `src/store.jsx`, `src/components.jsx`, `src/main.jsx`, `src/styles.css`, `README.md` and `package.json`. Local environment configuration contains the provided Maps value.

## Testing

~~~sh
npm test
npm run build
npm run dev
~~~

The automated tests cover listing filters, coordinate validation, distance, comparison limits and costs, matching scores, local assistant replies and provider ID validation. The provider test uses a mock response.

For live map checks, enter actual coordinates in a listing, open Map, select its marker and search nearby. Choose Estimate drive to request a route. Check comparison and assistant layouts at a narrow viewport.

Account access, real roommate requests and database persistence remain unavailable in this project. Their end to end tests cannot run until those services exist.
