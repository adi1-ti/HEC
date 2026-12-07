const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const AGGREGATES_PATH = path.join(__dirname, '..', '..', 'data', 'dataset_aggregates.json');

// GET /api/model/status
// Status of the machine learning service and Colab experiment benchmarks
router.get('/model/status', (req, res) => {
  let aggregates = {};
  if (fs.existsSync(AGGREGATES_PATH)) {
    aggregates = JSON.parse(fs.readFileSync(AGGREGATES_PATH, 'utf8'));
  }

  const mlBenchmarks = aggregates.colab_machine_learning_benchmarks || {};

  res.json({
    success: true,
    model_status: {
      connected: false,
      state: "EXPERIMENTAL_MODEL_UNAVAILABLE",
      display_badge: "Model integration pending",
      notice: "No live trained model artifact (.joblib / .onnx) or validated prediction API was supplied. In strict compliance with scientific and safety guidelines, no synthetic predictions, automated danger scores, or live risk alerts are generated."
    },
    notebook_research_experiment: {
      notebook_source: "Project.ipynb - Google Colab (Pages 20–28)",
      task_description: "District-level annual conflict count prediction using prior-year lagged incidents and one-hot district encoding",
      sample_size: {
        consecutive_year_pairs: 101,
        training_years: "2013–2023 (85 observations)",
        testing_year: "2024 holdout (16 observations)"
      },
      evaluation_metrics: mlBenchmarks.models || [
        { name: "Naive Baseline (Previous Year)", mae: 3.75, rmse: 5.16, r2: -0.95 },
        { name: "Random Forest Regressor (200 trees)", mae: 4.06, rmse: 4.885, r2: -0.748 },
        { name: "Decision Tree Regressor (depth=5)", mae: 4.112, rmse: 5.311, r2: -1.066 },
        { name: "Linear Regression (OLS)", mae: 4.434, rmse: 5.314, r2: -1.069 }
      ],
      feature_importance_rf: mlBenchmarks.feature_importance_rf || [],
      scientific_findings: [
        "All trained regression algorithms produced negative R-squared values on the 2024 test holdout.",
        "An R-squared below 0 proves that the trained models had greater residual variance than a simple horizontal line predicting the sample mean.",
        "The naive baseline (assuming incident count equals the previous year) beat the Random Forest in Mean Absolute Error (3.75 vs 4.06).",
        "Elephants move based on regional ecological drivers, monsoon floodings, and agricultural crop phenology that simple year-lagged tabular counters cannot capture without fine-grained telemetry or corridor land-cover data."
      ]
    },
    api_contract: {
      endpoint: "POST /api/model/predict",
      status: "503 Service Unavailable (Awaiting Validated Model Microservice)",
      expected_request_schema: {
        district: "string (e.g. 'Udalguri')",
        year: "number (e.g. 2025)",
        previous_year_incidents: "number (e.g. 12)",
        month: "string (optional e.g. 'Nov')"
      }
    }
  });
});

// POST /api/model/predict
// Future inference endpoint - currently returns 503 explaining that model artifact is not connected
router.post('/model/predict', (req, res) => {
  res.status(503).json({
    success: false,
    status: "EXPERIMENTAL_MODEL_UNAVAILABLE",
    display_badge: "Model integration pending",
    error: "Experimental model service is currently unavailable.",
    explanation: "No pre-trained model artifact or live validated inference microservice is connected. Colab research experiments showed negative R-squared (-0.748 for Random Forest) on test holdouts. Synthetic or unverified risk predictions are strictly prohibited to prevent misleading the public or field personnel.",
    documentation: "To connect a future validated model microservice, deploy an inference endpoint and configure the MODEL_SERVICE_URL environment variable."
  });
});

module.exports = router;
