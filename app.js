// ==========================================
// 🌐 روابط السيرفرات (Ngrok URLs)
// ==========================================
const TTS_URL = "https://05dd-34-181-250-189.ngrok-free.app"; // نوت بوك الـ TTS
const VC_URL = "https://fb39-34-181-157-77.ngrok-free.app";  // نوت بوك الـ Voice Conversion الحالية

// ==========================================
// 🎯 جلب عناصر الواجهة (الكرت والملفات)
// ==========================================
const pipelineCards = document.querySelectorAll('.pipeline .card');
const ttsCard = pipelineCards[0]; // الكرت الأول
const vcCard = pipelineCards[1]; // الكرت الثاني
const evcCard = pipelineCards[2]; // الكرت الثالث

const audioFileInput = document.getElementById("audioFile"); // زر رفع الملف الأساسي

// ==========================================
// 🎙️ 1. كرت الـ TTS (توليد الصوت من النص)
// ==========================================
const modal =
    document.getElementById("ttsModal");

const closeModal =
    document.querySelector(".close-modal");

ttsCard.addEventListener("click", () => {

    modal.style.display = "flex";

});

closeModal.addEventListener("click", () => {

    modal.style.display = "none";

});

document
    .getElementById("generateTTSBtn")
    .addEventListener("click", async () => {

        const text =
            document.getElementById("ttsInput").value;

        if (!text.trim()) {

            alert("Enter Text");

            return;
        }

        document
            .getElementById("ttsLoading")
            .style.display = "block";

        try {

            const formData =
                new FormData();

            formData.append(
                "text",
                text
            );

            const response =
                await fetch(
                    `${TTS_URL}/api/tts-generation`,
                    {
                        method: "POST",
                        headers: {
                            "ngrok-skip-browser-warning": "true"
                        },
                        body: formData
                    }
                );

            const audioBlob =
                await response.blob();

            const audioUrl =
                URL.createObjectURL(audioBlob);

            document
                .getElementById("ttsPlayer")
                .src = audioUrl;

            document
                .getElementById("ttsResult")
                .style.display = "block";

            window.currentTTSAudio =
                audioBlob;
            window.currentTTSAudioUrl = audioUrl;
        }

        catch (err) {

            alert(err.message);

        }

        finally {

            document
                .getElementById("ttsLoading")
                .style.display = "none";

        }

    });
// ==========================================
// 🔄 Open Voice Conversion Window
// ==========================================

const vcModal = document.getElementById("vcModal");
window.currentMode = "vc";
if (vcCard) {

    vcCard.style.cursor = "pointer";


    vcCard.addEventListener("click", () => {

        window.currentMode = "vc";

        vcModal.style.display = "flex";

    });

}

// ==========================================
// 🎭 3. كرت الـ Emotional Voice Conversion (تحويل المشاعر)
// ==========================================
if (evcCard) {

    evcCard.style.cursor = "pointer";

    evcCard.addEventListener("click", () => {

        if (!window.currentVCAudio) {

            document
                .getElementById(
                    "warningModal"
                )
                .style.display =
                "flex";
            console.log("WARNING OPEN");
            return;
        }

        document
            .getElementById("evcModal")
            .style.display = "flex";

    });

}

// ==========================================
// ⚙️ API
// ==========================================

const modalConvertBtn = document.getElementById("modalConvertBtn");

if (modalConvertBtn) {

    modalConvertBtn.addEventListener("click", async () => {


        const vcInput =
            document.getElementById("vcAudioInput");


        let sourceFile = null;


        // لو جاي من TTS
        if (window.currentPipelineAudio) {

            sourceFile = new File(
                [window.currentPipelineAudio],
                "tts_output.wav",
                {
                    type: "audio/wav"
                }
            );

        }

        // لو المستخدم رفع ملف
        else if (vcInput.files.length > 0) {

            sourceFile = vcInput.files[0];

        }


        if (!sourceFile) {

            alert("Upload audio first");

            return;

        }



        const formData = new FormData();

        formData.append(
            "file",
            sourceFile
        );
        let speaker = "Scarlett";

        const speakerSelect =
            document.getElementById(
                "vcSpeakerSelect"
            );

        if (speakerSelect) {

            speaker =
                speakerSelect.value;

        }

        formData.append(
            "speaker",
            speaker
        );

        formData.append(
            "mode",
            window.currentMode || "vc"
        );


        try {

            modalConvertBtn.disabled = true;

            modalConvertBtn.innerText =
                "Converting...";


            const response = await fetch(
                `${VC_URL}/api/voice-conversion`,
                {
                    method: "POST",

                    headers: {
                        "ngrok-skip-browser-warning": "true"
                    },

                    body: formData
                }
            );


            if (!response.ok) {

                throw new Error(
                    "Voice Conversion Failed"
                );

            }



            const blob =
                await response.blob();


            const audioURL =
                URL.createObjectURL(blob);



            const player =
                document.getElementById(
                    "vcPlayer"
                );


            player.src = audioURL;

            player.style.display =
                "block";



            document
                .getElementById("vcResult")
                .style.display =
                "block";


            window.currentVCAudio =
                blob;


        }

        catch (err) {

            alert(err.message);

        }

        finally {

            modalConvertBtn.disabled = false;

            modalConvertBtn.innerText =
                "Convert Voice";

        }


    });

}

// ==========================================
// 🛡️ 4. كود الـ Deepfake Detection (تحليل الصوت)
// ==========================================
const analyzeBtn = document.getElementById("analyzeBtn");
const fakeBar = document.getElementById("fakeBar");
const realBar = document.getElementById("realBar");
const fakeText = document.getElementById("fakeText");
const realText = document.getElementById("realText");
const accuracyText = document.getElementById("accuracyText");
const f1Text = document.getElementById("f1Text");
const recallText = document.getElementById("recallText");

if (analyzeBtn) {
    analyzeBtn.addEventListener("click", async () => {
        if (!audioFileInput.files[0]) {
            alert("Please upload a WAV or MP3 audio file first!");
            return;
        }

        const formData = new FormData();
        formData.append("reference_audio", audioFileInput.files[0]);
        formData.append("text", "Testing multi stage audio deepfake detection pipeline robustness.");
        formData.append("emotion", "happy");

        try {
            analyzeBtn.innerText = "Analyzing Audio...";
            analyzeBtn.disabled = true;

            // تصفير العدادات قبل التحليل
            fakeBar.style.width = "0%"; realBar.style.width = "0%";
            fakeText.innerText = "0%"; realText.innerText = "0%";

            // هنا سيتم توجيه الرابط لاحقاً لنوت بوك الـ Detection الثالثة
            const response = await fetch(`${VC_URL}/api/voice-conversion`, {
                method: "POST",
                headers: { "ngrok-skip-browser-warning": "true" },
                body: formData
            });

            if (!response.ok) throw new Error("Failed to connect to detection server.");

            const data = await response.json();

            if (data.status === "success") {
                const fakeProb = parseFloat(data.metrics.fake_probability);
                const realProb = 100 - fakeProb;

                fakeBar.style.width = fakeProb + "%";
                realBar.style.width = realProb + "%";
                fakeText.innerText = `${fakeProb.toFixed(1)}%`;
                realText.innerText = `${realProb.toFixed(1)}%`;

                accuracyText.innerHTML = `Speaker Similarity: <strong>${data.metrics.speaker_similarity}</strong>`;
                f1Text.innerHTML = `Detected Emotion: <strong>${data.metrics.detected_emotion.toUpperCase()}</strong>`;
                recallText.innerHTML = `Pipeline Status: <strong style="color: #e74c3c;">Deepfake Detected</strong>`;

                document.getElementById("results").scrollIntoView({ behavior: "smooth" });
            }

        } catch (error) {
            console.error("Error in pipeline:", error);
            alert("Connection Error: " + error.message);
        } finally {
            analyzeBtn.innerText = "Start Analysis";
            analyzeBtn.disabled = false;
        }
    });
}

// إغلاق أي مودال عند الضغط في مكان فارغ
window.onclick = function (event) {
    const ttsModal = document.getElementById('ttsModal');
    const vcModal = document.getElementById('vcModal');
    if (event.target == ttsModal) ttsModal.style.display = "none";
    if (event.target == vcModal) vcModal.style.display = "none";
}
document
    .getElementById("downloadTTS")
    .addEventListener("click", () => {

        if (!window.currentTTSAudioUrl) {
            alert("No audio generated yet");
            return;
        }

        const a = document.createElement("a");

        a.href = window.currentTTSAudioUrl;

        a.download = "tts_output.wav";

        a.click();

    });
document
    .getElementById("sendToVC")
    .addEventListener("click", () => {


        if (!window.currentTTSAudio) {

            alert("Generate audio first");

            return;
        }


        // حفظ صوت TTS للـ VC
        window.currentPipelineAudio =
            window.currentTTSAudio;
        const vcInput =
            document.getElementById("vcAudioInput");

        if (vcInput) {

            const fakeFile =
                new File(
                    [window.currentTTSAudio],
                    "tts_output.wav",
                    {
                        type: "audio/wav"
                    }
                );

            const dataTransfer =
                new DataTransfer();

            dataTransfer.items.add(fakeFile);

            vcInput.files =
                dataTransfer.files;
        }

        // اغلاق نافذة TTS
        document
            .getElementById("ttsModal")
            .style.display = "none";


        // فتح نافذة VC
        document
            .getElementById("vcModal")
            .style.display = "flex";


        // اظهار رسالة انه الصوت وصل
        const status =
            document.getElementById("vcStatus");


        if (status) {

            status.innerHTML =
                "✅ TTS audio loaded successfully";

        }


    });
document
    .getElementById("clearTTS")
    .addEventListener("click", () => {

        document
            .getElementById("ttsInput")
            .value = "";

        document
            .getElementById("ttsPlayer")
            .src = "";

        document
            .getElementById("ttsResult")
            .style.display = "none";

        window.currentTTSAudio = null;

        window.currentTTSAudioUrl = null;

        modal.style.display = "none";

    });
const closeVC =
    document.querySelector(".close-vc-modal");


if (closeVC) {

    closeVC.addEventListener("click", () => {

        vcModal.style.display = "none";

    });

}
// Download VC

document
    .getElementById("downloadVC")
    .addEventListener("click", () => {

        if (!window.currentVCAudio) {
            alert("No converted audio");
            return;
        }


        const url =
            URL.createObjectURL(window.currentVCAudio);


        const a =
            document.createElement("a");


        a.href = url;

        a.download = "converted_voice.wav";

        a.click();

    });


// Clear VC

document
    .getElementById("clearVC")
    .addEventListener("click", () => {


        document
            .getElementById("vcAudioInput")
            .value = "";


        document
            .getElementById("vcPlayer")
            .src = "";


        document
            .getElementById("vcResult")
            .style.display = "none";


        window.currentVCAudio = null;


        vcModal.style.display = "none";

    });


// Send to EVC

document
    .getElementById("sendToEVC")
    .addEventListener("click", () => {


        if (!window.currentVCAudio) {

            alert("Convert voice first");

            return;

        }


        window.currentPipelineAudio =
            window.currentVCAudio;


        document
            .getElementById("evcModal")
            .style.display = "flex";
    });
const closeEVC =
    document.querySelector(
        ".close-evc-modal"
    );

if (closeEVC) {

    closeEVC.addEventListener(
        "click",
        () => {

            document
                .getElementById(
                    "evcModal"
                )
                .style.display = "none";

        }
    );

}
document
    .getElementById("downloadEVC")
    ?.addEventListener(
        "click",
        () => {

            if (!window.currentEVCAudio) {

                alert(
                    "No EVC audio"
                );

                return;
            }

            const url =
                URL.createObjectURL(
                    window.currentEVCAudio
                );

            const a =
                document.createElement(
                    "a"
                );

            a.href = url;

            a.download =
                "emotion_voice.wav";

            a.click();

        }
    );
document
    .getElementById("runEVCBtn")
    ?.addEventListener(
        "click",
        async () => {

            if (!window.currentVCAudio) {

                alert(
                    "Please complete Voice Conversion first."
                );

                return;
            }

            const sourceFile =
                new File(
                    [window.currentVCAudio],
                    "vc_output.wav",
                    {
                        type: "audio/wav"
                    }
                );

            const formData =
                new FormData();

            formData.append(
                "file",
                sourceFile
            );

            formData.append(
                "speaker",
                "Scarlett"
            );

            formData.append(
                "mode",
                "evc"
            );

            try {

                document
                    .getElementById(
                        "evcSpinner"
                    )
                    .style.display =
                    "block";

                const response =
                    await fetch(
                        `${VC_URL}/api/voice-conversion`,
                        {
                            method: "POST",

                            headers: {
                                "ngrok-skip-browser-warning":
                                    "true"
                            },

                            body:
                                formData
                        }
                    );

                if (!response.ok) {

                    throw new Error(
                        "Emotion Conversion Failed"
                    );

                }

                const blob =
                    await response.blob();

                const audioURL =
                    URL.createObjectURL(
                        blob
                    );

                document
                    .getElementById(
                        "evcPlayer"
                    )
                    .src =
                    audioURL;

                document
                    .getElementById(
                        "evcResult"
                    )
                    .style.display =
                    "block";

                window.currentEVCAudio =
                    blob;

            }

            catch (err) {

                alert(
                    err.message
                );

            }

            finally {

                document
                    .getElementById(
                        "evcSpinner"
                    )
                    .style.display =
                    "none";

            }

        }
    );
document
    .getElementById("clearEVC")
    ?.addEventListener(
        "click",
        () => {

            document
                .getElementById(
                    "evcPlayer"
                )
                .src = "";

            document
                .getElementById(
                    "evcResult"
                )
                .style.display =
                "none";

            window.currentEVCAudio =
                null;

        }
    );
document
    .getElementById("goToDetection")
    ?.addEventListener(
        "click",
        () => {

            document
                .getElementById(
                    "evcModal"
                )
                .style.display =
                "none";

            document
                .getElementById(
                    "results"
                )
                .scrollIntoView({
                    behavior:
                        "smooth"
                });

        }
    );
document
    .getElementById("goToVCBtn")
    ?.addEventListener(
        "click",
        () => {

            document
                .getElementById(
                    "warningModal"
                )
                .style.display =
                "none";

            document
                .getElementById(
                    "vcModal"
                )
                .style.display =
                "flex";

        }
    );

document
    .getElementById("closeWarningBtn")
    ?.addEventListener(
        "click",
        () => {

            document
                .getElementById(
                    "warningModal"
                )
                .style.display =
                "none";

        }
    );
