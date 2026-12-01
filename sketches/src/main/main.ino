const unsigned long baudRate = 115200;
const int lightPin = A6;
const int soundPin = A2;
const int rotaryPin = A0;
const int buttonPin = 6;

void setup() {
  pinMode(buttonPin, INPUT);
  Serial.begin(baudRate);
}

int readSoundLevel() {
  int lowest = 1023;
  int highest = 0;
  unsigned long start = millis();

  // Measure the peak-to-peak signal over a short window in raw ADC counts.
  while (millis() - start < 30) {
    int sample = analogRead(soundPin);
    lowest = min(lowest, sample);
    highest = max(highest, sample);
  }
  return highest - lowest;
}

void loop() {
  int sound = readSoundLevel();
  int light = analogRead(lightPin);
  int rotary = analogRead(rotaryPin);
  bool pressed = digitalRead(buttonPin) == HIGH;

  // Send one complete JSON object per line.
  Serial.print(F("{\"light\":"));
  Serial.print(light);
  Serial.print(F(",\"sound\":"));
  Serial.print(sound);
  Serial.print(F(",\"rotary\":"));
  Serial.print(rotary);
  Serial.print(F(",\"button\":"));
  Serial.print(pressed ? F("true") : F("false"));
  Serial.println('}');

    delay(70);
}