# CitySense: pothole detection with YOLOv8

CitySense finds potholes in road video with a fine-tuned YOLOv8 Nano model, and shows the detections on a Next.js map dashboard. I built it solo for the 2026 Technology Leaders of Tomorrow Competition.

**[Live dashboard](https://city-sense-lac.vercel.app)** · **[Model weights and demo video](https://drive.google.com/drive/folders/1AIfIqyCbBTHCANjXbXII_jTsfHdNpa6C?usp=share_link)**

![CitySense dashboard with three metric cards above a dark map, with detection pins coloured by confidence](docs/dashboard.jpg)

*The detections are real. Their positions follow a simulated route, because the sample video has no GPS.*

## How it works

```text
road video -> YOLOv8 Nano -> detections.json + annotated video + text report
```

1. `train.py` fine-tunes `yolov8n.pt` on a single `pothole` class, for 25 epochs at 640 px on Apple Silicon.
2. `main.py` runs the model over a video, saves an annotated copy, and writes each detection to `detections.json` with a summary in `city_report.txt`.
3. `citysense-dash/` is the Next.js and Mapbox dashboard. It loads the detections and works out its totals from them.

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
- The dashboard shows saved results. It does not receive live data yet.
- Tracking potholes across frames would turn detections into a count of unique potholes.

## Author

Ahmad Esber, Computer Engineering student at İstinye University · [LinkedIn](https://www.linkedin.com/in/ahmad-esber-b611a8265)

Released under the MIT License.
