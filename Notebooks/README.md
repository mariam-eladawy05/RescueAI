# RescueAI Python Notebook

## Files
- `RescueAI.ipynb` — independently executable Python implementation and offline tests.
- `requirements.txt` — Python dependencies.
- `.env.example` — optional API configuration template.

## Run
From the repository root:

```powershell
python -m pip install -r Notebooks/requirements.txt
jupyter notebook Notebooks/RescueAI.ipynb
```

Select the Python 3.13 virtual environment as the notebook kernel.

## Data sources
The notebook reads the repository's actual:
- `Data/hospitals.csv`
- `Data/incident_log_reviewed.csv`

The supplied repository did not contain `Data/incident_log_final.csv`; the notebook uses the reviewed log and states this explicitly.

## Offline mode
Offline mode is the default. It uses deterministic analysis fixtures and mock route data. These are not live Gemini or OpenRouteService outputs.

## Optional live APIs
To enable optional live integrations:
1. Copy `.env.example` to `.env` in the repository root.
2. Add your own API keys locally.
3. Load the environment variables in your notebook session (for example, restart the kernel after setting them).
4. Set `USE_LIVE_GEMINI = True` or call the ORS functions explicitly.

Never commit `.env`, API keys, Telegram tokens, or configured workflow exports. Verify the model name is available in your account before using live Gemini.

## Safety
Educational simulation only. All hospital data and coordinates are fictional. No dispatch, medical assessment, or live hospital availability is provided.
