# RescueAI — Python Notebook

## 1. Project Overview

RescueAI is an educational Agentic AI emergency coordination simulation developed using n8n, Google Gemini, Telegram, Google Sheets, OpenRouteService (ORS), JavaScript, and Python.

This Jupyter Notebook provides an independently executable Python implementation of RescueAI's core decision-making and hospital recommendation algorithms.

It demonstrates how emergency information can be validated, classified, routed through decision rules, and used to select suitable fictional hospitals.

The notebook supports offline execution without API credentials, with optional live Google Gemini and OpenRouteService integration.

**Important:** RescueAI is an educational simulation. It does not provide medical advice, contact real emergency services, or dispatch ambulances.

## 2. Notebook Objectives

The notebook demonstrates:

- Emergency report analysis and structured classification.
- Emergency data validation and urgency assessment.
- Critical incident escalation.
- Missing-information handling.
- Hospital eligibility filtering.
- Hospital scoring and ranking.
- Alternative hospital recommendations.
- Geocoding and route-based selection.
- Incident logging and dataset analysis.
- Error handling and fallback mechanisms.
- Automated test scenarios and visualizations.

## 3. Technologies and Libraries

| Technology | Purpose |
|---|---|
| Python | Algorithm implementation |
| Jupyter Notebook | Interactive execution and explanation |
| Pandas | Dataset loading and analysis |
| NumPy | Numerical operations |
| Matplotlib | Data visualization |
| Google Gemini | Optional live emergency classification |
| OpenRouteService | Optional live geocoding and route calculations |
| Requests | HTTP API communication |
| python-dotenv | Environment variable configuration |

## 4. Repository Structure

The notebook uses the existing RescueAI GitHub repository:

https://github.com/mariam-eladawy05/RescueAI

Expected directory structure:

```text
RescueAI/
├── Data/
│   ├── hospitals.csv
│   ├── incident_log_final.csv
│   └── incident_log_reviewed.csv
│
├── Notebooks/
│   ├── RescueAI.ipynb
│   ├── requirements.txt
│   └── README.md
│
├── Source/
├── Workflows/
├── Testing/
├── README.md
└── PROJECT_STATUS.md
```

The notebook automatically searches its current directory and parent directories to locate `Data/hospitals.csv`.

For reliable execution, keep the notebook inside the repository's `Notebooks/` folder and keep the CSV files in `Data/`.

## 5. Installation

### Step 1 — Clone the repository

```bash
git clone https://github.com/mariam-eladawy05/RescueAI.git
cd RescueAI
```

If the repository is private, you must have GitHub access.

### Step 2 — Install dependencies

```bash
python -m pip install -r Notebooks/requirements.txt
```

### Step 3 — Start Jupyter Notebook

```bash
jupyter notebook
```

Open:

`Notebooks/RescueAI.ipynb`

Alternatively, open the notebook in VS Code with the Python and Jupyter extensions installed.

### Step 4 — Run the notebook

1. Select the correct Python environment/kernel.
2. Ensure the required CSV files exist in `Data/`.
3. Keep both live API flags disabled for offline execution.
4. Select **Restart Kernel and Run All Cells**.
5. Verify the displayed dataset information and test results.

Expected dataset sizes when using the final repository:

- 8 fictional hospital records.
- 45 simulated incident records from `incident_log_final.csv`.

## 6. Offline and Live Execution Modes

### Offline mode

Offline mode is the recommended default for demonstration and grading.

```python
USE_LIVE_GEMINI = False
USE_LIVE_ORS = False
```

Offline mode uses deterministic simulated inputs and does not require external API credentials.

It is suitable for reproducing the core algorithms, demonstrating decisions, and running tests.

### Optional live API mode

To enable live API integration, configure the required credentials privately in a `.env` file at the repository root.

Do not upload `.env` or any real credentials to GitHub.

The tested Gemini model is:

`models/gemini-2.5-flash`

OpenRouteService endpoints:

- Geocoding: `https://api.heigit.org/pelias/v1/search`
- Route matrix: `https://api.heigit.org/openrouteservice/v2/matrix/driving-car`

Enable the corresponding notebook flags only after configuring credentials and verifying the notebook's environment-variable names.

Live API functionality requires network access, valid credentials, and available API services.

## 7. Hospital Selection Algorithm

RescueAI evaluates hospitals using eligibility conditions including:

- Hospital availability.
- Sufficient bed capacity.
- Required medical specialties.
- Ambulance availability when required.
- Geographic compatibility.

Eligible hospitals are ranked using capacity, specialty coverage, ambulance availability, and geographic information.

When valid route information is available, distance and estimated driving time contribute to the ranking.

When route information is unavailable, the notebook demonstrates the location-based fallback.

The system selects a recommended hospital and may provide alternatives.

## 8. Final Integration and Testing

The following results were reported during notebook integration testing:

- All eight offline test scenarios passed.
- Successful execution from a fresh Jupyter kernel without errors.
- Live Google Gemini emergency classification.
- Automatic retry handling for temporary Gemini API errors.
- Critical emergency escalation and non-critical emergency routing.
- Live geocoding and route matrix integration.
- Successful route calculations for all eight fictional hospital destinations.
- Route-based hospital ranking and alternative recommendations.
- Location-based fallback when routing information is unavailable.

These are documented development test results; reproducing live API tests requires valid credentials and service availability.

## 9. Dataset Information

The notebook uses:

**`Data/hospitals.csv`**

Contains eight fictional hospital records used for resource filtering and ranking.

**`Data/incident_log_final.csv`**

Contains 45 simulated incident records collected during RescueAI development and testing.

**`Data/incident_log_reviewed.csv`**

An older reviewed dataset retained as a fallback.

The final incident log should be prioritized when available.

The 45 records are simulated incident records, not 45 independently passing tests.

## 10. Limitations

- Hospital records, capacities, and availability are fictional.
- Geocoding validation is restricted to Alexandria for the current demonstration.
- Route durations are estimated driving times, not live ambulance arrival times.
- The routing failure test simulates unavailable route information.
- The notebook reproduces core decision and ranking logic rather than every n8n workflow component.
- Offline classification demonstrations must not be confused with live Gemini inference.
- API availability, network access, and quotas may affect optional live execution.
- RescueAI does not authorize emergency dispatch or replace professional medical assessment.

## 11. Conclusion

The RescueAI notebook provides a reproducible educational demonstration of intelligent emergency coordination, combining AI-assisted analysis with deterministic validation, hospital eligibility filtering, geographic ranking, and simulated incident handling.

It complements the main n8n workflow and supports testing, technical discussion, and explanation of the project's algorithms.

**Project repository:** https://github.com/mariam-eladawy05/RescueAI