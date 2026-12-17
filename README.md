# CitySense: pothole detection with YOLOv8

CitySense finds potholes in road video with a fine-tuned YOLOv8 Nano model, and includes a Next.js map dashboard that shows how a city could monitor them. I built it solo for the 2026 Technology Leaders of Tomorrow Competition.

**[Live dashboard](https://city-sense-lac.vercel.app)** · **[Model weights and demo video](https://drive.google.com/drive/folders/1AIfIqyCbBTHCANjXbXII_jTsfHdNpa6C?usp=share_link)**

![CitySense dashboard with metric cards above a dark map of Fujairah](docs/dashboard.jpg)

*The dashboard is a concept demo: its map pins are simulated.*

## How it works

```text
road video -> YOLOv8 Nano -> detections.json + annotated video + text report
```

1. `train.py` fine-tunes `yolov8n.pt` on a single `pothole` class, for 25 epochs at 640 px on Apple Silicon.
2. `main.py` runs the model over a video, saves an annotated copy, and writes each detection to `detections.json` with a summary in `city_report.txt`.
3. `citysense-dash/` is the Next.js and Mapbox dashboard.

## Results

| Measure | Value | Source |
| :--- | :--- | :--- |
| F1-score | 0.87 | My own training run (logs not included yet) |
| Inference time | about 12 ms per frame | My own test on an M1 MacBook Air (logs not included yet) |
| Sample video | 140 detections in 97 frames, 52% average confidence | `city_report.txt`, `detections.json` |

Detections are counted per frame, so one pothole seen in ten frames counts ten times.

## Run it

Download `best.pt` from the link above into `models/`, then:

```bash
pip install -r requirements.txt
python main.py --source your_video.mp4 --weights models/best.pt --conf 0.25
```

For the dashboard:

```bash
cd citysense-dash
npm install
npm run dev
```

To retrain, put a YOLO-format dataset in `datasets/` and run `python train.py`. I used pothole images from RDD2022.

## Limitations and next steps

- Detections use one fixed location. Reading GPS from the video would give each one a real position.
- The dashboard does not read `detections.json` yet, so its pins and metric cards are fixed or simulated.
- The 5G link to the dashboard is a design idea and is not implemented here.
- Tracking potholes across frames would turn detections into a count of unique potholes.

## Author

Ahmad Esber, Computer Engineering student at İstinye University · [LinkedIn](https://www.linkedin.com/in/ahmad-esber-b611a8265)

Released under the MIT License.
