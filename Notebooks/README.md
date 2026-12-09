## Final Integration and Testing

The RescueAI Python notebook supports reproducible offline execution and optional live API integration.

### Verified Functionality

- All eight offline test scenarios passed.
- Successful execution from a fresh Jupyter kernel without errors.
- Live Google Gemini emergency classification.
- Automatic retry handling for temporary Gemini API errors.
- Critical emergency escalation and non-critical emergency routing.
- Live geocoding and route matrix integration.
- Successful route calculations for all eight fictional hospital destinations.
- Route-based hospital ranking and alternative recommendations.
- Location-based fallback when routing information is unavailable.

### API Configuration

Both live API integrations are disabled by default. To enable them, configure the private `.env` file in the repository root and enable the corresponding notebook flags.

The tested Gemini model is `models/gemini-2.5-flash`.

Updated API endpoints:

- Geocoding: `https://api.heigit.org/pelias/v1/search`
- Route matrix: `https://api.heigit.org/openrouteservice/v2/matrix/driving-car`

### Limitations

- Hospital records, capacities and availability are fictional.
- Geocoding validation is restricted to Alexandria for the current demonstration.
- Route durations are estimated driving times, not live ambulance arrival times.
- The routing failure test simulates unavailable route information.
- The notebook is an educational simulation and does not authorize emergency dispatch.
- The notebook reproduces core decision and ranking logic, rather than every n8n workflow component.