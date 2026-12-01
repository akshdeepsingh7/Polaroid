(() => {
    'use strict';

    let PER_PAGE = +localStorage.getItem('polaroid_layout') || 6;
    let showCutMarks = localStorage.getItem('polaroid_cuts') === '1';
    let scrapbookTilt = localStorage.getItem('polaroid_tilt') === '1';
    let recentEmojis = (() => {
        try {
            const parsed = JSON.parse(localStorage.getItem('polaroid_recent_emojis') || 'null');
            return Array.isArray(parsed) ? parsed : ['❤️', '✨', '🔥', '🌸', '😊', '🎉', '⭐', '📷'];
        } catch {
            return ['❤️', '✨', '🔥', '🌸', '😊', '🎉', '⭐', '📷'];
        }
    })();
    let activeEmojiCat = 'smileys';
    let camSessionToken = 0;
    let filterThumbToken = 0;
    let previewToken = 0;
    let storageQueue = Promise.resolve();

    const MAX_PX = 1200;
    const QUAL = 0.92;
    const THUMB = 72;
    const OUT_SZ = 1000;
    const SIZES = { s: 5, m: 8, l: 13 };
    const STICKER_SIZES = { s: 8, m: 12, l: 18 };

    const THEMES = {
        classic: { bg: '#faf8f4', border: '#e4dfd6', text: '#8d8579' },
        charcoal: { bg: '#2c2c2c', border: '#1e1e1e', text: '#eeeeee' },
        kraft: { bg: '#e3cab0', border: '#d1b79d', text: '#6e563e' },
        blush: { bg: '#fde2e4', border: '#f8c8cc', text: '#ad5e65' },
        mint: { bg: '#e8f5e9', border: '#c8e6c9', text: '#3e8e41' },
        sky: { bg: '#e3f2fd', border: '#bbdefb', text: '#3b73a8' },
        midnight: { bg: '#121212', border: '#242424', text: '#ffffff' }
    };

    const EMOJI_CATS = [
        { id: 'recent', icon: '🕒', label: 'Recent', items: [] },
        { id: 'smileys', icon: '😊', label: 'Smileys', items: [
            ['😀','grinning happy smile'],['😃','smile happy'],['😄','laugh happy'],['😁','grin'],['😆','laugh xd'],['😅','sweat laugh'],['🤣','rofl laugh'],['😂','joy tears laugh'],
            ['🙂','slight smile'],['🙃','upside down'],['😉','wink'],['😊','blush smile'],['😇','angel halo'],['🥰','love hearts'],['😍','heart eyes love'],['🤩','star struck'],
            ['😘','kiss love'],['😗','kiss'],['😚','kiss'],['😙','kiss'],['🥲','smiling tear'],['😋','yum tongue'],['😛','tongue'],['😜','wink tongue'],
            ['🤪','zany crazy'],['😝','squint tongue'],['🤑','money'],['🤗','hug'],['🤭','giggle'],['🤫','shush'],['🤔','think'],['🤐','zip'],
            ['🤨','raised eyebrow'],['😐','neutral'],['😑','expressionless'],['😶','no mouth'],['😏','smirk'],['😒','unamused'],['🙄','eye roll'],['😬','grimace'],
            ['😮‍💨','exhale'],['🤥','liar'],['😌','relieved'],['😔','pensive'],['😪','sleepy'],['🤤','drool'],['😴','sleep zzz'],['😷','mask'],
            ['🤒','sick'],['🤕','bandage'],['🤢','nauseated'],['🤮','vomit'],['🤧','sneeze'],['🥵','hot'],['🥶','cold'],['🥴','woozy'],
            ['😵','dizzy'],['🤯','mind blown'],['🤠','cowboy'],['🥳','party celebrate'],['🥸','disguise'],['😎','cool sunglasses'],['🤓','nerd'],['🧐','monocle'],
            ['😕','confused'],['😟','worried'],['🙁','frown'],['😮','open mouth'],['😯','hushed'],['😲','astonished'],['😳','flushed'],['🥺','pleading puppy'],
            ['🥹','holding back tears'],['😦','frowning'],['😧','anguished'],['😨','fearful'],['😰','anxious'],['😥','sad'],['😢','cry'],['😭','sob'],
            ['😱','scream'],['😖','confounded'],['😣','persevere'],['😞','disappointed'],['😓','downcast'],['😩','weary'],['😫','tired'],['🥱','yawn'],
            ['😤','triumph'],['😡','angry'],['😠','rage'],['🤬','cursing'],['😈','devil'],['👿','imp'],['💀','skull'],['👻','ghost'],
            ['👽','alien'],['🤖','robot'],['💩','poop'],['🫶','heart hands'],['🙌','raise hands'],['👏','clap'],['✌️','peace victory'],['👍','thumbs up'],
            ['👎','thumbs down'],['👌','ok'],['🤌','pinched'],['🤞','crossed fingers'],['🤟','love you'],['🤘','rock'],['🤙','call me'],['💪','muscle strong']
        ]},
        { id: 'hearts', icon: '❤️', label: 'Hearts & Sparkles', items: [
            ['❤️','red heart love'],['🧡','orange heart'],['💛','yellow heart'],['💚','green heart'],['💙','blue heart'],['💜','purple heart'],['🤎','brown heart'],['🖤','black heart'],
            ['🤍','white heart'],['🩷','pink heart'],['🩵','light blue heart'],['🩶','grey heart'],['💔','broken heart'],['❤️‍🔥','heart on fire'],['💖','sparkling heart'],['💗','growing heart'],
            ['💓','beating heart'],['💞','revolving hearts'],['💕','two hearts'],['💘','cupid arrow'],['💝','gift heart'],['💟','heart decoration'],['💌','love letter'],['💋','kiss mark'],
            ['✨','sparkles magic'],['⭐','star'],['🌟','glowing star'],['💫','dizzy star'],['⚡','lightning zap'],['🔥','fire hot lit'],['💥','boom'],['💯','100 hundred'],
            ['🎉','party popper'],['🎊','confetti'],['🎈','balloon'],['🎀','ribbon bow'],['🎁','gift present'],['🏆','trophy win'],['🥇','gold medal'],['👑','crown king queen']
        ]},
        { id: 'nature', icon: '🌸', label: 'Nature', items: [
            ['🌸','cherry blossom flower'],['🌺','hibiscus flower'],['🌻','sunflower'],['🌹','rose flower'],['🌷','tulip'],['🌼','blossom'],['💐','bouquet'],['🪷','lotus'],
            ['🍀','four leaf clover lucky'],['🌿','herb leaf'],['🌱','seedling'],['🪴','potted plant'],['🌵','cactus'],['🌴','palm tree'],['🌲','evergreen tree'],['🍁','maple leaf autumn'],
            ['🍂','fallen leaf'],['🍄','mushroom'],['🦋','butterfly'],['🐝','bee'],['🐞','ladybug'],['🐢','turtle'],['🐥','chick'],['🐣','hatching chick'],
            ['🐶','dog puppy'],['🐱','cat kitty'],['🐰','bunny rabbit'],['🦊','fox'],['🐻','bear'],['🐼','panda'],['🐨','koala'],['🦁','lion'],
            ['🐸','frog'],['🐳','whale'],['🐬','dolphin'],['🦩','flamingo'],['🦢','swan'],['🕊️','dove'],['☀️','sun sunny'],['🌤️','partly sunny'],
            ['⛅','cloud sun'],['🌈','rainbow'],['☁️','cloud'],['❄️','snowflake winter'],['☃️','snowman'],['🌊','ocean wave'],['🌙','crescent moon'],['🌕','full moon'],
            ['🪐','saturn planet'],['🌍','earth globe']
        ]},
        { id: 'food', icon: '🍓', label: 'Food & Drink', items: [
            ['🍓','strawberry'],['🍒','cherries'],['🍑','peach'],['🍋','lemon'],['🍉','watermelon'],['🍇','grapes'],['🍍','pineapple'],['🥭','mango'],
            ['🥑','avocado'],['🥐','croissant'],['🥯','bagel'],['🥞','pancakes'],['🧇','waffle'],['🍕','pizza'],['🍔','burger'],['🍟','fries'],
            ['🌮','taco'],['🍣','sushi'],['🍜','ramen noodles'],['🍦','ice cream'],['🍧','shaved ice'],['🍨','sundae'],['🍩','donut'],['🍪','cookie'],
            ['🎂','birthday cake'],['🍰','cake slice'],['🧁','cupcake'],['🍫','chocolate'],['🍬','candy'],['🍭','lollipop'],['☕','coffee'],['🍵','tea matcha'],
            ['🧋','boba bubble tea'],['🥤','soda cup'],['🍹','tropical drink'],['🥂','champagne cheers'],['🍷','wine'],['🍺','beer']
        ]},
        { id: 'travel', icon: '✈️', label: 'Travel & Places', items: [
            ['✈️','airplane flight travel'],['🚀','rocket space'],['🚗','car roadtrip'],['🚕','taxi'],['🚌','bus'],['🚲','bicycle bike'],['🛵','scooter'],['🚂','train'],
            ['⛵','sailboat'],['🚢','ship cruise'],['🏖️','beach umbrella'],['🏝️','island'],['🏔️','mountain snow'],['⛰️','mountain'],['🏕️','camping tent'],['🎡','ferris wheel'],
            ['🎢','roller coaster'],['🗼','tokyo tower'],['🗽','statue of liberty'],['🗽','nyc'],['🏰','castle'],['⛩️','shrine torii'],['🌆','cityscape sunset'],['🌃','night city'],
            ['🌉','bridge night'],['🌅','sunrise'],['🌄','mountain sunrise'],['🗺️','world map'],['🧭','compass'],['🧳','luggage suitcase']
        ]},
        { id: 'objects', icon: '📷', label: 'Objects & Music', items: [
            ['📷','camera photo'],['📸','camera flash'],['📹','video camera'],['🎞️','film frames'],['🎬','clapperboard movie'],['🎵','music note'],['🎶','music notes'],['🎧','headphones'],
            ['🎤','microphone'],['🎸','guitar'],['🎹','piano'],['🎺','trumpet'],['🎨','art palette'],['🖌️','paintbrush'],['✏️','pencil'],['📝','memo note'],
            ['📖','book'],['📚','books'],['🏷️','label tag'],['📌','pushpin pin'],['📍','location pin'],['💬','speech bubble'],['💭','thought bubble'],['🕶️','sunglasses'],
            ['👓','glasses'],['👒','sun hat'],['👟','sneaker'],['👠','high heel'],['💎','diamond gem'],['💍','ring'],['🔑','key'],['🕰️','clock'],
            ['💡','lightbulb idea'],['🕯️','candle'],['🪩','disco ball']
        ]},
        { id: 'symbols', icon: '♻️', label: 'Symbols', items: [
            ['✔️','check mark'],['❌','cross mark'],['❗','exclamation'],['❓','question'],['➕','plus'],['➖','minus'],['♾️','infinity'],['♻️','recycle'],
            ['☮️','peace symbol'],['☯️','yin yang'],['☪️','crescent'],['✝️','cross'],['♈','aries'],['♉','taurus'],['♊','gemini'],['♋','cancer'],
            ['♌','leo'],['♍','virgo'],['♎','libra'],['♏','scorpio'],['♐','sagittarius'],['♑','capricorn'],['♒','aquarius'],['♓','pisces'],
            ['🆗','ok'],['🆕','new'],['🆓','free'],['🆙','up'],['🆒','cool'],['🔞','18'],['⚠️','warning'],['🚫','no prohibited']
        ]}
    ];
    const FILTERS = [
        { key: 'original', name: 'Original' },
        { key: 'polaroid', name: 'Polaroid' },
        { key: 'kodak', name: 'Gold 200' },
        { key: 'faded', name: 'Faded' },
        { key: 'warm', name: 'Warm' },
        { key: 'cool', name: 'Cool' },
        { key: 'cinestill', name: 'Cine' },
        { key: 'bw', name: 'B&W' },
        { key: 'sepia', name: 'Sepia' }
    ];

    let photos = [];
    let undoStack = [];
    let redoStack = [];
    let stream = null;
    let facing = 'environment';
    let camTimerOn = false;
    let camCountdownTimer = null;
    let dragIdx = null;
    let nextId = 1;
    let nextOvId = 1;
    let editIdx = -1;
    let selOvId = null;
    let ctxActiveIdx = -1;
    let activePolDownloadUrl = null;
    let editImgW = 1000;
    let editImgH = 1000;

    const $ = id => document.getElementById(id);

    const d = {
        camModal: $('cameraModal'), video: $('camVideo'), camErr: $('camErr'),
        shutterBtn: $('shutterBtn'), closeCam: $('closeCamBtn'), flipBtn: $('flipBtn'),
        camTimerBtn: $('camTimerBtn'), camTimerBadge: $('camTimerBadge'),
        camGridBtn: $('camGridBtn'), camGrid: $('camGrid'),
        camCountdown: $('camCountdown'), camShotCount: $('camShotCount'),
        editorModal: $('editorModal'), editorPolaroid: $('editorPolaroid'),
        editorImg: $('editorImg'), captionIn: $('captionInput'),
        editorImgWrap: $('editorImgWrap'), ovLayer: $('ovLayer'),
        editorPhotoIdx: $('editorPhotoIdx'),
        prevPhotoBtn: $('prevPhotoBtn'), nextPhotoBtn: $('nextPhotoBtn'),
        flipHBtn: $('flipHBtn'), editorDownloadBtn: $('editorDownloadBtn'),
        applyAllBtn: $('applyAllBtn'), scrapbookBtn: $('scrapbookBtn'),
        emojiCats: $('emojiCats'), emojiSearch: $('emojiSearch'), customEmojiInput: $('customEmojiInput'),
        filterStrip: $('filterStrip'), rotateBtn: $('rotateBtn'), rotateLeftBtn: $('rotateLeftBtn'),
        closeEditor: $('closeEditorBtn'), editorDone: $('editorDone'),
        addTextBtn: $('addTextBtn'), addStickerBtn: $('addStickerBtn'),
        ovTools: $('ovTools'), ovToolsLabel: $('ovToolsLabel'),
        ovColorGrp: $('ovColorGrp'), ovFontGrp: $('ovFontGrp'),
        ovSizeGrp: $('ovSizeGrp'), ovSlidersGrp: $('ovSlidersGrp'),
        stickerGrid: $('stickerGrid'), delOvBtn: $('delOvBtn'),
        dropZone: $('dropZone'), flash: $('flash'), toast: $('toast'),
        takeBtn: $('takePhotoBtn'), uploadBtn: $('uploadBtn'), fileIn: $('fileInput'),
        emptyTakeBtn: $('emptyTakeBtn'), emptyUploadBtn: $('emptyUploadBtn'), sampleBtn: $('sampleBtn'),
        studioWorkspace: $('studioWorkspace'),
        gallery: $('gallerySection'), strip: $('strip'), count: $('photoCount'),
        clearBtn: $('clearBtn'), undoBtn: $('undoBtn'), redoBtn: $('redoBtn'), shuffleBtn: $('shuffleBtn'),
        preview: $('previewSection'), pages: $('pages'), pageInfo: $('pageInfo'),
        printBtn: $('printBtn'), downloadBtn: $('downloadBtn'), cutMarksBtn: $('cutMarksBtn'),
        empty: $('emptyState'),
        ctxMenu: $('contextMenu'), ctxEdit: $('ctxEdit'), ctxRotate: $('ctxRotate'),
        ctxDuplicate: $('ctxDuplicate'), ctxMoveLeft: $('ctxMoveLeft'),
        ctxMoveRight: $('ctxMoveRight'), ctxDelete: $('ctxDelete'), ctxSave: $('ctxSave'),
        themeBar: $('themeBar'), laySel: $('laySel'), capFontSel: $('capFontSel'),
        tabFilters: $('tabFilters'), tabAdjust: $('tabAdjust'), tabCrop: $('tabCrop'), tabDecorate: $('tabDecorate'),
        filtersPanel: $('filtersPanel'), adjustPanel: $('adjustPanel'), cropPanel: $('cropPanel'), decoratePanel: $('decoratePanel'),
        resetAdjustBtn: $('resetAdjustBtn'),
        brightnessSlider: $('brightnessSlider'), contrastSlider: $('contrastSlider'), saturationSlider: $('saturationSlider'),
        vignetteSlider: $('vignetteSlider'), grainSlider: $('grainSlider'),
        brightnessVal: $('brightnessVal'), contrastVal: $('contrastVal'), saturationVal: $('saturationVal'),
        vignetteVal: $('vignetteVal'), grainVal: $('grainVal'),
        btnFitCrop: $('btnFitCrop'), btnFitFit: $('btnFitFit'), zoomSlider: $('zoomSlider'), zoomVal: $('zoomVal'),
        dateStampBtn: $('dateStampBtn'),
        ovColorPicker: $('ovColorPicker'), ovSizeSlider: $('ovSizeSlider'), ovRotateSlider: $('ovRotateSlider')
    };

    function init() {
        d.takeBtn.onclick = openCam;
        d.emptyTakeBtn.onclick = openCam;
        d.closeCam.onclick = closeCam;
        d.shutterBtn.onclick = triggerCapture;
        d.flipBtn.onclick = flip;
        d.camTimerBtn.onclick = toggleCamTimer;
        d.camGridBtn.onclick = toggleCamGrid;

        d.uploadBtn.onclick = () => d.fileIn.click();
        d.emptyUploadBtn.onclick = () => d.fileIn.click();
        d.sampleBtn.onclick = loadSamplePhotos;
        d.fileIn.onchange = onUpload;

        d.clearBtn.onclick = clearAll;
        d.undoBtn.onclick = undo;
        d.redoBtn.onclick = redo;
        d.shuffleBtn.onclick = shuffle;
        d.printBtn.onclick = () => photos.length && window.print();
        d.downloadBtn.onclick = downloadPages;
        d.cutMarksBtn.onclick = toggleCutMarks;
        d.cutMarksBtn.classList.toggle('active', showCutMarks);
        d.scrapbookBtn.onclick = toggleScrapbookTilt;
        d.scrapbookBtn.classList.toggle('active', scrapbookTilt);

        d.closeEditor.onclick = doneEditor;
        d.editorDone.onclick = doneEditor;
        d.prevPhotoBtn.onclick = () => switchEditorPhoto(-1);
        d.nextPhotoBtn.onclick = () => switchEditorPhoto(1);
        d.flipHBtn.onclick = () => flipPhotoHorizontal(editIdx);
        d.editorDownloadBtn.onclick = () => { if (editIdx >= 0) downloadSinglePolaroid(editIdx); };
        d.applyAllBtn.onclick = applyStyleToAll;
        d.rotateBtn.onclick = () => rotatePhoto(editIdx, 90);
        d.rotateLeftBtn.onclick = () => rotatePhoto(editIdx, 270);
        d.addTextBtn.onclick = addText;
        d.addStickerBtn.onclick = () => d.emojiSearch.focus();
        d.delOvBtn.onmousedown = e => e.preventDefault();
        d.delOvBtn.onclick = deleteOv;

        initEmojiPicker();

        d.camModal.onclick = e => { if (e.target === d.camModal) closeCam(); };
        d.editorModal.onclick = e => { if (e.target === d.editorModal) doneEditor(); };
        d.ovLayer.onclick = e => { if (e.target === d.ovLayer) selectOv(null); };

        d.ovTools.querySelectorAll('.cdot').forEach(b => b.onclick = () => setOvColor(b.dataset.c));
        d.ovTools.querySelectorAll('.sz-btn').forEach(b => b.onclick = () => setOvSize(b.dataset.s));
        d.ovTools.querySelectorAll('.fn-btn').forEach(b => b.onclick = () => setOvFont(b.dataset.f));

        d.tabFilters.onclick = () => switchEditorTab('filters');
        d.tabAdjust.onclick = () => switchEditorTab('adjust');
        d.tabCrop.onclick = () => switchEditorTab('crop');
        d.tabDecorate.onclick = () => switchEditorTab('decorate');

        d.resetAdjustBtn.onclick = resetAdjustments;

        const bindAdjustSlider = (slider, valEl, key) => {
            slider.oninput = e => {
                if (editIdx < 0 || !photos[editIdx]) return;
                const photo = photos[editIdx];
                ensurePhotoDefaults(photo);
                const v = parseInt(e.target.value, 10);
                photo.adjust[key] = v;
                valEl.textContent = v;
                renderPhotoDragPreview(photo);
            };
            slider.onchange = () => {
                if (editIdx >= 0 && photos[editIdx]) {
                    saveUndo();
                    reprocessPhoto(photos[editIdx]);
                }
            };
        };

        bindAdjustSlider(d.brightnessSlider, d.brightnessVal, 'brightness');
        bindAdjustSlider(d.contrastSlider, d.contrastVal, 'contrast');
        bindAdjustSlider(d.saturationSlider, d.saturationVal, 'saturation');
        bindAdjustSlider(d.vignetteSlider, d.vignetteVal, 'vignette');
        bindAdjustSlider(d.grainSlider, d.grainVal, 'grain');

        d.btnFitCrop.onclick = () => setFitMode('crop');
        d.btnFitFit.onclick = () => setFitMode('fit');

        d.zoomSlider.oninput = e => {
            if (editIdx < 0 || !photos[editIdx]) return;
            const photo = photos[editIdx];
            ensurePhotoDefaults(photo);
            photo.crop.scale = parseFloat(e.target.value);
            d.zoomVal.textContent = photo.crop.scale.toFixed(1) + '×';
            clampCropCenter(photo);
            renderPhotoDragPreview(photo);
        };
        d.zoomSlider.onchange = () => {
            if (editIdx >= 0 && photos[editIdx]) {
                saveUndo();
                reprocessPhoto(photos[editIdx]);
            }
        };

        d.dateStampBtn.onclick = () => {
            if (editIdx < 0 || !photos[editIdx]) return;
            saveUndo();
            const photo = photos[editIdx];
            photo.dateStamp = !photo.dateStamp;
            updateDateStampToggle(photo.dateStamp);
            reprocessPhoto(photo);
        };

        d.capFontSel.querySelectorAll('.fit-btn').forEach(btn => {
            btn.onclick = () => {
                if (editIdx < 0 || !photos[editIdx]) return;
                saveUndo();
                photos[editIdx].captionFont = btn.dataset.cf;
                updateCaptionFontUI(btn.dataset.cf);
                saveToStorage();
            };
        });

        let captionUndoSaved = false;
        d.captionIn.onfocus = () => { captionUndoSaved = false; };
        d.captionIn.oninput = () => {
            if (editIdx >= 0 && photos[editIdx]) {
                if (!captionUndoSaved) {
                    saveUndo();
                    captionUndoSaved = true;
                }
                photos[editIdx].caption = d.captionIn.value;
            }
        };

        d.ovColorPicker.oninput = e => setOvColor(e.target.value);
        d.ovSizeSlider.oninput = e => {
            const ov = getOv(selOvId);
            if (!ov) return;
            ov.size = parseFloat(e.target.value);
            renderEditorOverlays();
        };
        d.ovSizeSlider.onchange = () => {
            saveUndo();
            if (editIdx >= 0 && photos[editIdx]) {
                generateFinal(photos[editIdx]).then(() => render());
            }
        };
        d.ovRotateSlider.oninput = e => {
            const ov = getOv(selOvId);
            if (!ov) return;
            ov.rotation = parseInt(e.target.value, 10);
            renderEditorOverlays();
        };
        d.ovRotateSlider.onchange = () => {
            saveUndo();
            if (editIdx >= 0 && photos[editIdx]) {
                generateFinal(photos[editIdx]).then(() => render());
            }
        };

        d.editorImgWrap.onmousedown = e => {
            if (e.target === d.editorImg || e.target === d.ovLayer) {
                selectOv(null);
                startPhotoDrag(e);
            }
        };
        d.editorImgWrap.ontouchstart = e => {
            if (e.target === d.editorImg || e.target === d.ovLayer) {
                selectOv(null);
                startPhotoTouch(e);
            }
        };

        document.addEventListener('keydown', e => {
            const activeEl = document.activeElement;
            const isEditingText = activeEl && (activeEl.tagName === 'INPUT' || activeEl.hasAttribute('contenteditable'));

            if (e.key === 'Escape') {
                if (activeEl && activeEl.getAttribute('contenteditable') === 'true') {
                    activeEl.blur();
                    return;
                }
                if (d.editorModal.classList.contains('active')) doneEditor();
                else if (d.camModal.classList.contains('active')) closeCam();
                hideContextMenu();
            }
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey && !isEditingText) {
                e.preventDefault();
                undo();
            }
            if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') || ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'z')) {
                if (!isEditingText) {
                    e.preventDefault();
                    redo();
                }
            }
            if (selOvId && (e.key === 'Delete' || e.key === 'Backspace') && !isEditingText) {
                deleteOv();
            }
        });

        let dragCounter = 0;
        document.addEventListener('dragenter', e => {
            e.preventDefault();
            if (e.dataTransfer.types.includes('Files')) {
                dragCounter++;
                d.dropZone.classList.remove('hidden');
            }
        });
        document.addEventListener('dragleave', e => {
            e.preventDefault();
            dragCounter--;
            if (dragCounter <= 0) {
                dragCounter = 0;
                d.dropZone.classList.add('hidden');
            }
        });
        document.addEventListener('dragover', e => e.preventDefault());
        document.addEventListener('drop', e => {
            e.preventDefault();
            dragCounter = 0;
            d.dropZone.classList.add('hidden');
            if (e.dataTransfer.files.length) processFiles(Array.from(e.dataTransfer.files));
        });

        d.ctxEdit.onclick = () => { if (ctxActiveIdx >= 0) openEditor(ctxActiveIdx); hideContextMenu(); };
        d.ctxRotate.onclick = () => { if (ctxActiveIdx >= 0) rotatePhoto(ctxActiveIdx, 90); hideContextMenu(); };
        d.ctxDuplicate.onclick = () => { if (ctxActiveIdx >= 0) duplicatePhoto(ctxActiveIdx); hideContextMenu(); };
        d.ctxMoveLeft.onclick = () => { if (ctxActiveIdx > 0) movePhoto(ctxActiveIdx, ctxActiveIdx - 1); hideContextMenu(); };
        d.ctxMoveRight.onclick = () => { if (ctxActiveIdx >= 0 && ctxActiveIdx < photos.length - 1) movePhoto(ctxActiveIdx, ctxActiveIdx + 1); hideContextMenu(); };
        d.ctxSave.onclick = () => {
            if (ctxActiveIdx >= 0 && photos[ctxActiveIdx]) {
                if (activePolDownloadUrl) {
                    triggerDownload(activePolDownloadUrl, 'polaroid-' + photos[ctxActiveIdx].id + '.png');
                } else {
                    downloadSinglePolaroid(ctxActiveIdx);
                }
            }
            hideContextMenu();
        };
        d.ctxDelete.onclick = () => { if (ctxActiveIdx >= 0 && photos[ctxActiveIdx]) removePhoto(photos[ctxActiveIdx].id); hideContextMenu(); };

        d.strip.oncontextmenu = onPhotoContextMenu;
        d.pages.oncontextmenu = onPhotoContextMenu;

        document.addEventListener('click', e => { if (!e.target.closest('#contextMenu')) hideContextMenu(); });
        document.addEventListener('contextmenu', e => { if (!e.target.closest('.strip-item, .pol')) hideContextMenu(); });
        document.addEventListener('scroll', hideContextMenu, { passive: true });
        window.addEventListener('resize', hideContextMenu);

        d.themeBar.querySelectorAll('.topt').forEach(b => {
            b.onclick = () => {
                if (editIdx < 0 || !photos[editIdx]) return;
                saveUndo();
                const themeName = b.dataset.t;
                photos[editIdx].frameTheme = themeName;
                d.themeBar.querySelectorAll('.topt').forEach(btn => btn.classList.toggle('active', btn === b));
                updateEditorPolaroidTheme(themeName);
                render();
            };
        });

        d.laySel.querySelectorAll('.lay-btn').forEach(btn => {
            btn.onclick = () => {
                PER_PAGE = +btn.dataset.n;
                localStorage.setItem('polaroid_layout', PER_PAGE);
                d.laySel.querySelectorAll('.lay-btn').forEach(b => b.classList.toggle('active', b === btn));
                render();
            };
        });
        d.laySel.querySelectorAll('.lay-btn').forEach(btn => btn.classList.toggle('active', +btn.dataset.n === PER_PAGE));

        loadFromStorage();
    }

    function ensurePhotoDefaults(p) {
        if (!p.crop) p.crop = { x: 0.5, y: 0.5, scale: 1.0, fit: 'crop' };
        if (p.crop.fit === undefined) p.crop.fit = 'crop';
        if (p.crop.scale === undefined) p.crop.scale = 1.0;
        if (p.crop.x === undefined) p.crop.x = 0.5;
        if (p.crop.y === undefined) p.crop.y = 0.5;
        if (!p.adjust) p.adjust = { brightness: 0, contrast: 0, saturation: 0, vignette: 25, grain: 0 };
        if (p.adjust.vignette === undefined) p.adjust.vignette = 25;
        if (p.adjust.grain === undefined) p.adjust.grain = 0;
        if (!p.overlays) p.overlays = [];
        if (!p.frameTheme) p.frameTheme = 'classic';
        if (!p.captionFont) p.captionFont = 'Caveat';
        if (p.dateStamp === undefined) p.dateStamp = false;
    }

    function clonePhotosForHistory(list) {
        return list.map(p => ({
            ...p,
            overlays: JSON.parse(JSON.stringify(p.overlays || [])),
            crop: JSON.parse(JSON.stringify(p.crop || { x: 0.5, y: 0.5, scale: 1.0, fit: 'crop' })),
            adjust: JSON.parse(JSON.stringify(p.adjust || { brightness: 0, contrast: 0, saturation: 0, vignette: 25, grain: 0 }))
        }));
    }

    function saveUndo() {
        undoStack.push(clonePhotosForHistory(photos));
        if (undoStack.length > 30) undoStack.shift();
        d.undoBtn.disabled = false;
        redoStack = [];
        d.redoBtn.disabled = true;
    }

    function syncEditorAfterHistory() {
        if (!d.editorModal.classList.contains('active')) return;
        if (!photos.length) {
            selOvId = null;
            d.editorModal.classList.remove('active');
            d.ovTools.classList.add('hidden');
            editIdx = -1;
            return;
        }
        editIdx = Math.max(0, Math.min(editIdx, photos.length - 1));
        openEditor(editIdx);
    }

    function undo() {
        if (!undoStack.length) return;
        redoStack.push(clonePhotosForHistory(photos));
        d.redoBtn.disabled = false;
        photos = undoStack.pop();
        d.undoBtn.disabled = !undoStack.length;
        render();
        syncEditorAfterHistory();
        showToast('Undone');
    }

    function redo() {
        if (!redoStack.length) return;
        undoStack.push(clonePhotosForHistory(photos));
        d.undoBtn.disabled = false;
        photos = redoStack.pop();
        d.redoBtn.disabled = !redoStack.length;
        render();
        syncEditorAfterHistory();
        showToast('Redone');
    }

    async function openCam() {
        d.camModal.classList.add('active');
        d.camErr.classList.add('hidden');
        d.camShotCount.textContent = photos.length;
        await startCameraStream();
    }

    async function startCameraStream() {
        const token = ++camSessionToken;
        if (stream) {
            stream.getTracks().forEach(t => t.stop());
            stream = null;
        }
        d.video.srcObject = null;
        d.video.classList.toggle('mirrored', facing === 'user');
        try {
            const newStream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 1280 } },
                audio: false
            });
            if (token !== camSessionToken || !d.camModal.classList.contains('active')) {
                newStream.getTracks().forEach(t => t.stop());
                return;
            }
            stream = newStream;
            d.video.srcObject = stream;
            d.camErr.classList.add('hidden');
        } catch {
            if (token === camSessionToken) d.camErr.classList.remove('hidden');
        }
    }

    function closeCam() {
        camSessionToken++;
        if (camCountdownTimer) {
            clearInterval(camCountdownTimer);
            camCountdownTimer = null;
        }
        d.camCountdown.classList.add('hidden');
        d.camModal.classList.remove('active');
        if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
        d.video.srcObject = null;
    }

    async function flip() {
        facing = facing === 'environment' ? 'user' : 'environment';
        await startCameraStream();
    }

    function toggleCamTimer() {
        camTimerOn = !camTimerOn;
        d.camTimerBtn.classList.toggle('active', camTimerOn);
        d.camTimerBadge.classList.toggle('hidden', !camTimerOn);
        d.camTimerBtn.title = camTimerOn ? 'Self-timer: 3s' : 'Self-timer: Off';
    }

    function toggleCamGrid() {
        d.camGrid.classList.toggle('hidden');
        d.camGridBtn.classList.toggle('active', !d.camGrid.classList.contains('hidden'));
    }

    function triggerCapture() {
        if (!d.video.srcObject) return;
        if (!camTimerOn) {
            capture();
            return;
        }
        if (camCountdownTimer) return;
        let sec = 3;
        d.camCountdown.textContent = sec;
        d.camCountdown.classList.remove('hidden');
        camCountdownTimer = setInterval(() => {
            sec--;
            if (sec <= 0) {
                clearInterval(camCountdownTimer);
                camCountdownTimer = null;
                d.camCountdown.classList.add('hidden');
                capture();
            } else {
                d.camCountdown.textContent = sec;
            }
        }, 1000);
    }

    function capture() {
        if (!d.video.srcObject || !d.video.videoWidth) return;
        d.flash.classList.add('on');
        setTimeout(() => d.flash.classList.remove('on'), 110);

        const v = d.video;
        const s = Math.min(v.videoWidth, v.videoHeight);
        const out = Math.min(s, MAX_PX);
        const c = document.createElement('canvas');
        c.width = out; c.height = out;
        const ctx = c.getContext('2d');

        if (facing === 'user') {
            ctx.translate(out, 0);
            ctx.scale(-1, 1);
        }
        ctx.drawImage(v, (v.videoWidth - s) / 2, (v.videoHeight - s) / 2, s, s, 0, 0, out, out);
        ctx.setTransform(1, 0, 0, 1, 0, 0);

        const original = c.toDataURL('image/jpeg', QUAL);
        const p = createPhotoObject(original);
        applyFilter(ctx, out, out, p.filter, p.adjust);
        p.dataUrl = c.toDataURL('image/jpeg', QUAL);
        p.finalUrl = p.dataUrl;

        saveUndo();
        photos.push(p);
        d.camShotCount.textContent = photos.length;
        render();
        showToast('Photo captured');
    }

    function createPhotoObject(originalDataUrl, overrides = {}) {
        const now = new Date();
        const yy = String(now.getFullYear()).slice(-2);
        const mm = String(now.getMonth() + 1).padStart(2, '0');
        const dd = String(now.getDate()).padStart(2, '0');
        return {
            id: nextId++,
            original: originalDataUrl,
            dataUrl: originalDataUrl,
            finalUrl: originalDataUrl,
            filter: 'polaroid',
            caption: '',
            captionFont: 'Caveat',
            rotation: 0,
            overlays: [],
            frameTheme: 'classic',
            dateStamp: false,
            dateText: `'${yy} ${mm} ${dd}`,
            crop: { x: 0.5, y: 0.5, scale: 1.0, fit: 'crop' },
            adjust: { brightness: 0, contrast: 0, saturation: 0, vignette: 25, grain: 0 },
            ...overrides
        };
    }

    function onUpload(e) {
        processFiles(Array.from(e.target.files));
        d.fileIn.value = '';
    }

    async function processFiles(files) {
        const validFiles = files.filter(f => f.type.startsWith('image/'));
        if (!validFiles.length) return;

        const loadedPhotos = await Promise.all(validFiles.map(f => new Promise(resolve => {
            const reader = new FileReader();
            reader.onload = ev => {
                const img = new Image();
                img.onload = () => {
                    const w = img.naturalWidth, h = img.naturalHeight;
                    let targetW = w, targetH = h;
                    if (w > MAX_PX || h > MAX_PX) {
                        if (w > h) { targetW = MAX_PX; targetH = Math.round(h * MAX_PX / w); }
                        else { targetH = MAX_PX; targetW = Math.round(w * MAX_PX / h); }
                    }
                    const origCvs = document.createElement('canvas');
                    origCvs.width = targetW; origCvs.height = targetH;
                    origCvs.getContext('2d').drawImage(img, 0, 0, w, h, 0, 0, targetW, targetH);
                    const original = origCvs.toDataURL('image/jpeg', QUAL);

                    const sqCvs = document.createElement('canvas');
                    sqCvs.width = OUT_SZ; sqCvs.height = OUT_SZ;
                    const sqCtx = sqCvs.getContext('2d');
                    const s = Math.min(targetW, targetH);
                    sqCtx.drawImage(origCvs, (targetW - s) / 2, (targetH - s) / 2, s, s, 0, 0, OUT_SZ, OUT_SZ);

                    const p = createPhotoObject(original);
                    applyFilter(sqCtx, OUT_SZ, OUT_SZ, p.filter, p.adjust);
                    p.dataUrl = sqCvs.toDataURL('image/jpeg', QUAL);
                    p.finalUrl = p.dataUrl;
                    resolve(p);
                };
                img.onerror = () => resolve(null);
                img.src = ev.target.result;
            };
            reader.onerror = () => resolve(null);
            reader.onabort = () => resolve(null);
            reader.readAsDataURL(f);
        })));

        const added = loadedPhotos.filter(Boolean);
        if (!added.length) return;

        saveUndo();
        photos.push(...added);
        render();
        showToast(added.length === 1 ? 'Photo added' : `${added.length} photos added`);
    }

    function loadSamplePhotos() {
        saveUndo();
        const samples = [
            { title: 'golden hour', bg1: '#f6d365', bg2: '#fda085', accent: '#fff2cc', filter: 'kodak', theme: 'classic' },
            { title: 'ocean breeze', bg1: '#89f7fe', bg2: '#66a6ff', accent: '#ffffff', filter: 'cool', theme: 'sky' },
            { title: 'late night', bg1: '#232526', bg2: '#414345', accent: '#e05a47', filter: 'cinestill', theme: 'charcoal' }
        ];

        samples.forEach((s, idx) => {
            const c = document.createElement('canvas');
            c.width = 800; c.height = 800;
            const ctx = c.getContext('2d');
            const grad = ctx.createLinearGradient(0, 0, 800, 800);
            grad.addColorStop(0, s.bg1);
            grad.addColorStop(1, s.bg2);
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, 800, 800);

            ctx.fillStyle = s.accent;
            ctx.globalAlpha = 0.85;
            ctx.beginPath();
            ctx.arc(400, 340, 120, 0, Math.PI * 2);
            ctx.fill();

            ctx.globalAlpha = 0.25;
            ctx.fillStyle = '#000000';
            ctx.beginPath();
            ctx.moveTo(0, 560);
            ctx.quadraticCurveTo(260, 440, 520, 540);
            ctx.quadraticCurveTo(680, 600, 800, 500);
            ctx.lineTo(800, 800);
            ctx.lineTo(0, 800);
            ctx.closePath();
            ctx.fill();
            ctx.globalAlpha = 1;

            const original = c.toDataURL('image/jpeg', QUAL);
            const p = createPhotoObject(original, {
                caption: s.title,
                filter: s.filter,
                frameTheme: s.theme,
                dateStamp: idx === 0
            });
            applyFilter(ctx, 800, 800, p.filter, p.adjust);
            if (p.dateStamp) drawDateStamp(ctx, 800, 800, p.dateText);
            p.dataUrl = c.toDataURL('image/jpeg', QUAL);
            p.finalUrl = p.dataUrl;
            photos.push(p);
        });

        render();
        showToast('Sample photos added');
    }

    function renderProcessedCanvas(img, photo, outSz) {
        ensurePhotoDefaults(photo);
        const c = document.createElement('canvas');
        c.width = outSz;
        c.height = outSz;
        const ctx = c.getContext('2d');

        const rot = photo.rotation || 0;
        const sw = img.width, sh = img.height;
        const tempCvs = document.createElement('canvas');
        if (rot === 90 || rot === 270) {
            tempCvs.width = sh; tempCvs.height = sw;
        } else {
            tempCvs.width = sw; tempCvs.height = sh;
        }
        const tctx = tempCvs.getContext('2d');
        tctx.translate(tempCvs.width / 2, tempCvs.height / 2);
        tctx.rotate(rot * Math.PI / 180);
        if (photo.flipH) tctx.scale(-1, 1);
        tctx.drawImage(img, -sw / 2, -sh / 2);

        const tw = tempCvs.width, th = tempCvs.height;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, outSz, outSz);

        if (photo.crop.fit === 'fit') {
            ctx.save();
            ctx.filter = `blur(${Math.round(outSz * 0.022)}px) saturate(0.75) brightness(0.86)`;
            const bgScale = Math.max(outSz / tw, outSz / th);
            const bgW = tw * bgScale, bgH = th * bgScale;
            ctx.drawImage(tempCvs, (outSz - bgW) / 2, (outSz - bgH) / 2, bgW, bgH);
            ctx.restore();

            ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
            ctx.fillRect(0, 0, outSz, outSz);

            const fitScale = Math.min(outSz / tw, outSz / th) * photo.crop.scale;
            const destW = tw * fitScale, destH = th * fitScale;
            const px = (outSz - destW) / 2 + (photo.crop.x - 0.5) * (outSz - destW);
            const py = (outSz - destH) / 2 + (photo.crop.y - 0.5) * (outSz - destH);
            ctx.drawImage(tempCvs, px, py, destW, destH);
        } else {
            const sSize = Math.min(tw, th) / photo.crop.scale;
            const cx = photo.crop.x * tw;
            const cy = photo.crop.y * th;
            const sx = Math.max(0, Math.min(tw - sSize, cx - sSize / 2));
            const sy = Math.max(0, Math.min(th - sSize, cy - sSize / 2));
            ctx.drawImage(tempCvs, sx, sy, sSize, sSize, 0, 0, outSz, outSz);
        }

        applyFilter(ctx, outSz, outSz, photo.filter, photo.adjust);
        if (photo.dateStamp) {
            drawDateStamp(ctx, outSz, outSz, photo.dateText || "'26 11 26");
        }
        return c;
    }

    function drawDateStamp(ctx, w, h, text) {
        ctx.save();
        const sz = Math.round(w * 0.036);
        ctx.font = `700 ${sz}px "Space Mono", monospace`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'bottom';
        ctx.shadowColor = 'rgba(255, 110, 20, 0.85)';
        ctx.shadowBlur = Math.round(w * 0.008);
        ctx.fillStyle = '#ff8c3a';
        ctx.fillText(text, w * 0.94, h * 0.945);
        ctx.restore();
    }

    function reprocessPhoto(photo) {
        const token = ++previewToken;
        const img = new Image();
        img.onload = () => {
            const c = renderProcessedCanvas(img, photo, OUT_SZ);
            photo.dataUrl = c.toDataURL('image/jpeg', QUAL);
            generateFinal(photo).then(() => {
                render();
                if (token === previewToken && editIdx >= 0 && photos[editIdx]?.id === photo.id) {
                    d.editorImg.src = photo.dataUrl;
                }
            });
        };
        img.onerror = () => {};
        img.src = photo.original;
    }

    function renderPhotoDragPreview(photo) {
        const token = ++previewToken;
        const img = new Image();
        img.onload = () => {
            if (token !== previewToken) return;
            const c = renderProcessedCanvas(img, photo, 400);
            if (editIdx >= 0 && photos[editIdx]?.id === photo.id) {
                d.editorImg.src = c.toDataURL('image/jpeg', 0.82);
            }
        };
        img.onerror = () => {};
        img.src = photo.original;
    }

    function generateFinal(photo) {
        if (!photo.overlays || !photo.overlays.length) {
            photo.finalUrl = photo.dataUrl;
            return Promise.resolve();
        }
        return new Promise(resolve => {
            const img = new Image();
            img.onload = () => {
                const c = document.createElement('canvas');
                c.width = img.width; c.height = img.height;
                const ctx = c.getContext('2d');
                ctx.drawImage(img, 0, 0);
                photo.overlays.forEach(ov => drawOvOnCanvas(ctx, ov, img.width, img.height));
                photo.finalUrl = c.toDataURL('image/jpeg', QUAL);
                resolve();
            };
            img.onerror = () => {
                photo.finalUrl = photo.dataUrl;
                resolve();
            };
            img.src = photo.dataUrl;
        });
    }

    function drawOvOnCanvas(ctx, ov, w, h) {
        const px = ov.x / 100 * w;
        const py = ov.y / 100 * h;
        const sz = ov.size / 100 * w;
        ctx.save();
        ctx.translate(px, py);
        if (ov.rotation) ctx.rotate(ov.rotation * Math.PI / 180);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        if (ov.type === 'text') {
            ctx.font = `700 ${sz}px "${ov.font}", sans-serif`;
            ctx.fillStyle = ov.color;
            ctx.shadowColor = 'rgba(0,0,0,0.4)';
            ctx.shadowBlur = sz * 0.2;
            ctx.shadowOffsetY = sz * 0.05;
            ctx.fillText(ov.content, 0, 0);
        } else {
            ctx.font = `${sz}px serif`;
            ctx.fillText(ov.content, 0, 0);
        }
        ctx.restore();
    }

    function applyFilter(ctx, w, h, key, adjust = null) {
        const hasFilter = key !== 'original';
        const bAdj = adjust?.brightness || 0;
        const cAdj = adjust?.contrast || 0;
        const sAdj = adjust?.saturation || 0;
        const vigAdj = adjust?.vignette !== undefined ? adjust.vignette : (hasFilter && key !== 'bw' ? 25 : 0);
        const grainAdj = adjust?.grain || 0;

        if (!hasFilter && !bAdj && !cAdj && !sAdj && !vigAdj && !grainAdj) return;

        const id = ctx.getImageData(0, 0, w, h);
        const px = id.data;
        const cx = w / 2, cy = h / 2;
        const maxDSq = cx * cx + cy * cy;
        const vigFactor = vigAdj / 100;

        const bVal = bAdj * 2.55;
        const cFactor = cAdj ? (259 * (cAdj * 2 + 255)) / (255 * (259 - cAdj * 2)) : 1;
        const sFactor = sAdj ? 1 + sAdj / 100 : 1;

        let i = 0;
        for (let y = 0; y < h; y++) {
            const dySq = (y - cy) ** 2;
            for (let x = 0; x < w; x++) {
                const dxSq = (x - cx) ** 2;
                let r = px[i], g = px[i + 1], b = px[i + 2];

                if (hasFilter) {
                    switch (key) {
                        case 'polaroid': {
                            r = r * 1.06 + 8; g = g * 1.01 + 4; b = b * 0.94;
                            const a = (r + g + b) / 3;
                            r = r * 0.88 + a * 0.12; g = g * 0.88 + a * 0.12; b = b * 0.88 + a * 0.12;
                            r = (r - 127.5) * 1.08 + 133.5;
                            g = (g - 127.5) * 1.08 + 130.5;
                            b = (b - 127.5) * 1.08 + 127.5;
                            break;
                        }
                        case 'kodak': {
                            r = r * 1.1 + 10; g = g * 1.04 + 6; b = b * 0.88;
                            r = (r - 127.5) * 1.12 + 127.5;
                            g = (g - 127.5) * 1.08 + 127.5;
                            b = (b - 127.5) * 1.06 + 127.5;
                            break;
                        }
                        case 'faded': {
                            r = r * 0.88 + 32; g = g * 0.86 + 30; b = b * 0.84 + 38;
                            r = (r - 127.5) * 0.82 + 127.5;
                            g = (g - 127.5) * 0.82 + 127.5;
                            b = (b - 127.5) * 0.82 + 127.5;
                            const a = (r + g + b) / 3;
                            r = r * 0.85 + a * 0.15;
                            g = g * 0.85 + a * 0.15;
                            b = b * 0.85 + a * 0.15;
                            break;
                        }
                        case 'warm': {
                            r = r * 1.12 + 12; g = g * 1.02 + 4; b = b * 0.86;
                            r = (r - 127.5) * 1.06 + 127.5;
                            g = (g - 127.5) * 1.06 + 127.5;
                            b = (b - 127.5) * 1.06 + 127.5;
                            break;
                        }
                        case 'cool': {
                            r = r * 0.9; g = g * 0.97 + 2; b = b * 1.12 + 8;
                            const a = (r + g + b) / 3;
                            r = r * 0.9 + a * 0.1; g = g * 0.9 + a * 0.1; b = b * 0.9 + a * 0.1;
                            r = (r - 127.5) * 1.05 + 127.5;
                            g = (g - 127.5) * 1.05 + 127.5;
                            b = (b - 127.5) * 1.05 + 127.5;
                            break;
                        }
                        case 'cinestill': {
                            const lum = (r + g + b) / 765;
                            r = r * (0.94 + lum * 0.16) + 4;
                            g = g * 0.98 + 4;
                            b = b * (1.14 - lum * 0.12) + 10;
                            r = (r - 127.5) * 1.1 + 127.5;
                            g = (g - 127.5) * 1.1 + 127.5;
                            b = (b - 127.5) * 1.1 + 127.5;
                            break;
                        }
                        case 'bw': {
                            const gr = 0.299 * r + 0.587 * g + 0.114 * b;
                            r = g = b = (gr - 127.5) * 1.15 + 127.5;
                            break;
                        }
                        case 'sepia': {
                            const gr = 0.299 * r + 0.587 * g + 0.114 * b;
                            r = (gr * 1.18 + 22 - 127.5) * 1.05 + 127.5;
                            g = (gr * 1.0 + 12 - 127.5) * 1.05 + 127.5;
                            b = (gr * 0.78 - 127.5) * 1.05 + 127.5;
                            break;
                        }
                    }
                }

                if (vigFactor > 0) {
                    const distSq = (dxSq + dySq) / maxDSq;
                    const vig = 1 - distSq * vigFactor;
                    r *= vig; g *= vig; b *= vig;
                }

                if (bAdj) { r += bVal; g += bVal; b += bVal; }
                if (cAdj) {
                    r = cFactor * (r - 127.5) + 127.5;
                    g = cFactor * (g - 127.5) + 127.5;
                    b = cFactor * (b - 127.5) + 127.5;
                }
                if (sAdj) {
                    const gr = 0.299 * r + 0.587 * g + 0.114 * b;
                    r = gr + (r - gr) * sFactor;
                    g = gr + (g - gr) * sFactor;
                    b = gr + (b - gr) * sFactor;
                }

                if (grainAdj > 0) {
                    const noise = (Math.random() - 0.5) * grainAdj * 1.8;
                    r += noise; g += noise; b += noise;
                }

                px[i] = r < 0 ? 0 : (r > 255 ? 255 : r);
                px[i + 1] = g < 0 ? 0 : (g > 255 ? 255 : g);
                px[i + 2] = b < 0 ? 0 : (b > 255 ? 255 : b);
                i += 4;
            }
        }
        ctx.putImageData(id, 0, 0);
    }

    function openEditor(idx) {
        if (idx < 0 || !photos[idx]) return;
        editIdx = idx;
        selOvId = null;
        const p = photos[idx];
        ensurePhotoDefaults(p);

        d.editorPhotoIdx.textContent = `#${idx + 1} of ${photos.length}`;
        d.editorImg.src = p.dataUrl;
        d.captionIn.value = p.caption || '';
        d.editorModal.classList.add('active');
        d.ovTools.classList.add('hidden');

        switchEditorTab('filters');
        buildFilterThumbs(p);
        renderEditorOverlays();

        d.themeBar.querySelectorAll('.topt').forEach(b => b.classList.toggle('active', b.dataset.t === p.frameTheme));
        updateEditorPolaroidTheme(p.frameTheme);
        updateCaptionFontUI(p.captionFont);
        updateDateStampToggle(p.dateStamp);

        d.brightnessSlider.value = p.adjust.brightness;
        d.brightnessVal.textContent = p.adjust.brightness;
        d.contrastSlider.value = p.adjust.contrast;
        d.contrastVal.textContent = p.adjust.contrast;
        d.saturationSlider.value = p.adjust.saturation;
        d.saturationVal.textContent = p.adjust.saturation;
        d.vignetteSlider.value = p.adjust.vignette;
        d.vignetteVal.textContent = p.adjust.vignette;
        d.grainSlider.value = p.adjust.grain;
        d.grainVal.textContent = p.adjust.grain;

        d.zoomSlider.value = p.crop.scale;
        d.zoomVal.textContent = p.crop.scale.toFixed(1) + '×';
        d.btnFitCrop.classList.toggle('active', p.crop.fit === 'crop');
        d.btnFitFit.classList.toggle('active', p.crop.fit === 'fit');
        d.prevPhotoBtn.disabled = photos.length < 2;
        d.nextPhotoBtn.disabled = photos.length < 2;
        d.applyAllBtn.disabled = photos.length < 2;
        d.flipHBtn.classList.toggle('active', !!p.flipH);

        const img = new Image();
        img.onload = () => {
            editImgW = img.width;
            editImgH = img.height;
        };
        img.src = p.original;
    }

    function switchEditorTab(tabName) {
        d.tabFilters.classList.toggle('active', tabName === 'filters');
        d.tabAdjust.classList.toggle('active', tabName === 'adjust');
        d.tabCrop.classList.toggle('active', tabName === 'crop');
        d.tabDecorate.classList.toggle('active', tabName === 'decorate');

        d.filtersPanel.classList.toggle('hidden', tabName !== 'filters');
        d.adjustPanel.classList.toggle('hidden', tabName !== 'adjust');
        d.cropPanel.classList.toggle('hidden', tabName !== 'crop');
        d.decoratePanel.classList.toggle('hidden', tabName !== 'decorate');
    }

    function updateEditorPolaroidTheme(themeName) {
        const theme = THEMES[themeName] || THEMES.classic;
        d.editorPolaroid.style.background = theme.bg;
        d.editorPolaroid.style.borderColor = theme.border;
        d.captionIn.style.color = theme.text;
    }

    function updateCaptionFontUI(fontName) {
        d.capFontSel.querySelectorAll('.fit-btn').forEach(b => b.classList.toggle('active', b.dataset.cf === fontName));
        if (fontName === 'Space Mono') {
            d.captionIn.style.fontFamily = "'Space Mono', monospace";
            d.captionIn.style.fontSize = '0.92rem';
        } else if (fontName === 'Inter') {
            d.captionIn.style.fontFamily = "'Inter', sans-serif";
            d.captionIn.style.fontSize = '0.95rem';
        } else {
            d.captionIn.style.fontFamily = "'Caveat', cursive";
            d.captionIn.style.fontSize = '1.35rem';
        }
    }

    function updateDateStampToggle(isOn) {
        d.dateStampBtn.setAttribute('aria-pressed', isOn ? 'true' : 'false');
        d.dateStampBtn.querySelector('.toggle-txt').textContent = isOn ? 'On' : 'Off';
    }

    function resetAdjustments() {
        if (editIdx < 0 || !photos[editIdx]) return;
        saveUndo();
        const p = photos[editIdx];
        p.adjust = { brightness: 0, contrast: 0, saturation: 0, vignette: 25, grain: 0 };
        d.brightnessSlider.value = 0; d.brightnessVal.textContent = '0';
        d.contrastSlider.value = 0; d.contrastVal.textContent = '0';
        d.saturationSlider.value = 0; d.saturationVal.textContent = '0';
        d.vignetteSlider.value = 25; d.vignetteVal.textContent = '25';
        d.grainSlider.value = 0; d.grainVal.textContent = '0';
        reprocessPhoto(p);
    }

    function setFitMode(mode) {
        if (editIdx < 0 || !photos[editIdx]) return;
        saveUndo();
        const photo = photos[editIdx];
        ensurePhotoDefaults(photo);
        photo.crop.fit = mode;
        d.btnFitCrop.classList.toggle('active', mode === 'crop');
        d.btnFitFit.classList.toggle('active', mode === 'fit');
        reprocessPhoto(photo);
    }

    function clampCropCenter(photo) {
        const rot = photo.rotation || 0;
        let tw = editImgW, th = editImgH;
        if (rot === 90 || rot === 270) { tw = editImgH; th = editImgW; }
        if (photo.crop.fit === 'crop') {
            const sSize = Math.min(tw, th) / photo.crop.scale;
            const minX = sSize / (2 * tw);
            const maxX = 1 - minX;
            const minY = sSize / (2 * th);
            const maxY = 1 - minY;
            photo.crop.x = Math.max(minX, Math.min(maxX, photo.crop.x));
            photo.crop.y = Math.max(minY, Math.min(maxY, photo.crop.y));
        }
    }

    function doneEditor() {
        if (editIdx >= 0 && photos[editIdx]) {
            photos[editIdx].caption = d.captionIn.value.trim();
            generateFinal(photos[editIdx]).then(() => render());
        }
        selOvId = null;
        d.editorModal.classList.remove('active');
        d.ovTools.classList.add('hidden');
        editIdx = -1;
    }

    function buildFilterThumbs(photo) {
        const token = ++filterThumbToken;
        d.filterStrip.innerHTML = '';
        const thumbImg = new Image();
        thumbImg.onload = () => {
            if (token !== filterThumbToken) return;
            d.filterStrip.innerHTML = '';
            FILTERS.forEach(f => {
                const tc = document.createElement('canvas');
                tc.width = THUMB; tc.height = THUMB;
                const tctx = tc.getContext('2d');
                const s = Math.min(thumbImg.width, thumbImg.height);
                tctx.drawImage(thumbImg, (thumbImg.width - s) / 2, (thumbImg.height - s) / 2, s, s, 0, 0, THUMB, THUMB);
                applyFilter(tctx, THUMB, THUMB, f.key);

                const opt = document.createElement('div');
                opt.className = 'filter-opt' + (photo.filter === f.key ? ' active' : '');
                const img = document.createElement('img');
                img.className = 'filter-thumb';
                img.src = tc.toDataURL('image/jpeg', 0.8);
                img.alt = f.name;
                const label = document.createElement('span');
                label.className = 'filter-name';
                label.textContent = f.name;
                opt.appendChild(img);
                opt.appendChild(label);
                opt.onclick = () => pickFilter(f.key);
                d.filterStrip.appendChild(opt);
            });
        };
        thumbImg.src = photo.original;
    }

    function pickFilter(key) {
        if (editIdx < 0 || !photos[editIdx] || photos[editIdx].filter === key) return;
        saveUndo();
        photos[editIdx].filter = key;
        d.filterStrip.querySelectorAll('.filter-opt').forEach((el, i) => el.classList.toggle('active', FILTERS[i].key === key));
        reprocessPhoto(photos[editIdx]);
    }

    function addText() {
        if (editIdx < 0) return;
        saveUndo();
        const ov = { id: nextOvId++, type: 'text', content: 'Hello', x: 50, y: 50, size: SIZES.m, color: '#ffffff', font: 'Inter', sizeKey: 'm', rotation: 0 };
        photos[editIdx].overlays.push(ov);
        renderEditorOverlays();
        selectOv(ov.id);
        const el = d.ovLayer.querySelector(`[data-id="${ov.id}"]`);
        if (el) {
            el.contentEditable = 'true';
            el.focus();
            selectAllText(el);
        }
    }

    function addSticker(emoji) {
        if (editIdx < 0 || !emoji) return;
        saveUndo();
        const ov = { id: nextOvId++, type: 'sticker', content: emoji, x: 50, y: 50, size: STICKER_SIZES.m, sizeKey: 'm', rotation: 0 };
        photos[editIdx].overlays.push(ov);
        recentEmojis = [emoji, ...recentEmojis.filter(e => e !== emoji)].slice(0, 16);
        localStorage.setItem('polaroid_recent_emojis', JSON.stringify(recentEmojis));
        if (activeEmojiCat === 'recent') renderEmojiGrid();
        renderEditorOverlays();
        selectOv(ov.id);
    }

    function initEmojiPicker() {
        d.emojiCats.innerHTML = '';
        EMOJI_CATS.forEach(cat => {
            const btn = document.createElement('button');
            btn.className = 'emoji-cat-btn' + (cat.id === activeEmojiCat ? ' active' : '');
            btn.textContent = cat.icon;
            btn.title = cat.label;
            btn.onclick = () => {
                activeEmojiCat = cat.id;
                d.emojiSearch.value = '';
                d.emojiCats.querySelectorAll('.emoji-cat-btn').forEach(b => b.classList.toggle('active', b === btn));
                renderEmojiGrid();
            };
            d.emojiCats.appendChild(btn);
        });

        d.emojiSearch.oninput = () => renderEmojiGrid();
        let lastCustomEmoji = '';
        let lastCustomAt = 0;
        const submitCustomEmoji = val => {
            const now = Date.now();
            if (!val || (val === lastCustomEmoji && now - lastCustomAt < 100)) return;
            lastCustomEmoji = val;
            lastCustomAt = now;
            d.customEmojiInput.value = '';
            addSticker(val);
        };
        d.customEmojiInput.onkeydown = e => {
            if (e.key === 'Enter') {
                e.preventDefault();
                submitCustomEmoji(d.customEmojiInput.value.trim());
            }
        };
        d.customEmojiInput.oninput = () => {
            const val = d.customEmojiInput.value.trim();
            if (val && /\p{Emoji_Presentation}|\p{Extended_Pictographic}/u.test(val)) {
                submitCustomEmoji(val);
            }
        };

        renderEmojiGrid();
    }

    function renderEmojiGrid() {
        const q = d.emojiSearch.value.trim().toLowerCase();
        d.stickerGrid.innerHTML = '';
        let list = [];

        if (q) {
            const seen = new Set();
            EMOJI_CATS.forEach(cat => {
                if (cat.id === 'recent') return;
                cat.items.forEach(([em, kw]) => {
                    if (!seen.has(em) && (kw.includes(q) || em.includes(q))) {
                        seen.add(em);
                        list.push([em, kw]);
                    }
                });
            });
        } else if (activeEmojiCat === 'recent') {
            list = recentEmojis.map(em => [em, em]);
        } else {
            const cat = EMOJI_CATS.find(c => c.id === activeEmojiCat);
            list = cat ? cat.items : [];
        }

        if (!list.length) {
            const empty = document.createElement('div');
            empty.className = 'emoji-empty';
            empty.textContent = q ? 'No matching emojis — paste any emoji in "+ Any"' : 'No recent emojis yet';
            d.stickerGrid.appendChild(empty);
            return;
        }

        list.forEach(([em, kw]) => {
            const b = document.createElement('button');
            b.className = 'sk';
            b.textContent = em;
            b.title = kw;
            b.onclick = () => addSticker(em);
            d.stickerGrid.appendChild(b);
        });
    }

    function switchEditorPhoto(delta) {
        if (editIdx < 0 || photos.length < 2) return;
        photos[editIdx].caption = d.captionIn.value.trim();
        const prevIdx = editIdx;
        const nextIndex = (editIdx + delta + photos.length) % photos.length;
        generateFinal(photos[prevIdx]).then(() => render());
        openEditor(nextIndex);
    }

    function flipPhotoHorizontal(idx) {
        if (idx < 0 || !photos[idx]) return;
        saveUndo();
        photos[idx].flipH = !photos[idx].flipH;
        if (idx === editIdx) d.flipHBtn.classList.toggle('active', !!photos[idx].flipH);
        reprocessPhoto(photos[idx]);
    }

    function applyStyleToAll() {
        if (editIdx < 0 || !photos[editIdx] || photos.length < 2) return;
        const src = photos[editIdx];
        saveUndo();
        photos.forEach((p, i) => {
            if (i === editIdx) return;
            p.filter = src.filter;
            p.frameTheme = src.frameTheme;
            p.captionFont = src.captionFont;
            p.dateStamp = src.dateStamp;
            reprocessPhoto(p);
        });
        showToast('Style applied to all photos');
    }

    function selectOv(id) {
        selOvId = id;
        d.ovLayer.querySelectorAll('.ov-item').forEach(el => el.classList.toggle('selected', +el.dataset.id === id));
        if (id) {
            const ov = getOv(id);
            if (!ov) { d.ovTools.classList.add('hidden'); return; }
            switchEditorTab('decorate');
            d.ovTools.classList.remove('hidden');
            d.ovToolsLabel.textContent = ov.type === 'sticker' ? 'Selected Sticker' : 'Selected Text';

            d.ovColorPicker.value = ov.color || '#ffffff';
            d.ovSizeSlider.value = ov.size || 8;
            d.ovRotateSlider.value = ov.rotation || 0;

            d.ovTools.querySelectorAll('.cdot').forEach(b => b.classList.toggle('active', b.dataset.c === ov.color));
            d.ovTools.querySelectorAll('.sz-btn').forEach(b => b.classList.toggle('active', b.dataset.s === ov.sizeKey));
            d.ovTools.querySelectorAll('.fn-btn').forEach(b => b.classList.toggle('active', b.dataset.f === ov.font));

            const isSticker = ov.type === 'sticker';
            d.ovColorGrp.classList.toggle('hidden', isSticker);
            d.ovFontGrp.classList.toggle('hidden', isSticker);
        } else {
            d.ovTools.classList.add('hidden');
        }
    }

    function getOv(id) {
        if (editIdx < 0 || !photos[editIdx]) return null;
        return photos[editIdx].overlays.find(o => o.id === id);
    }

    function setOvColor(color) {
        const ov = getOv(selOvId);
        if (!ov || ov.type !== 'text') return;
        saveUndo();
        ov.color = color;
        d.ovColorPicker.value = color;
        d.ovTools.querySelectorAll('.cdot').forEach(b => b.classList.toggle('active', b.dataset.c === color));
        renderEditorOverlays();
    }

    function setOvSize(key) {
        const ov = getOv(selOvId);
        if (!ov) return;
        saveUndo();
        ov.sizeKey = key;
        ov.size = ov.type === 'text' ? SIZES[key] : STICKER_SIZES[key];
        d.ovSizeSlider.value = ov.size;
        d.ovTools.querySelectorAll('.sz-btn').forEach(b => b.classList.toggle('active', b.dataset.s === key));
        renderEditorOverlays();
    }

    function setOvFont(font) {
        const ov = getOv(selOvId);
        if (!ov || ov.type !== 'text') return;
        saveUndo();
        ov.font = font;
        d.ovTools.querySelectorAll('.fn-btn').forEach(b => b.classList.toggle('active', b.dataset.f === font));
        renderEditorOverlays();
    }

    function deleteOv() {
        if (!selOvId || editIdx < 0 || !photos[editIdx]) return;
        saveUndo();
        photos[editIdx].overlays = photos[editIdx].overlays.filter(o => o.id !== selOvId);
        selOvId = null;
        d.ovTools.classList.add('hidden');
        renderEditorOverlays();
        generateFinal(photos[editIdx]).then(() => render());
    }

    function renderEditorOverlays() {
        d.ovLayer.innerHTML = '';
        if (editIdx < 0 || !photos[editIdx]) return;
        const wrapW = d.editorImgWrap.offsetWidth || 234;

        photos[editIdx].overlays.forEach(ov => {
            const el = document.createElement('div');
            el.className = 'ov-item' + (ov.type === 'text' ? ' ov-text' : ' ov-sticker') + (ov.id === selOvId ? ' selected' : '');
            el.dataset.id = ov.id;
            el.style.left = ov.x + '%';
            el.style.top = ov.y + '%';
            el.style.transform = `translate(-50%, -50%)${ov.rotation ? ` rotate(${ov.rotation}deg)` : ''}`;

            const pxSize = ov.size / 100 * wrapW;
            if (ov.type === 'text') {
                el.contentEditable = 'false';
                el.spellcheck = false;
                el.textContent = ov.content;
                el.style.fontSize = pxSize + 'px';
                el.style.color = ov.color;
                el.style.fontFamily = `"${ov.font}", sans-serif`;

                el.onblur = () => {
                    el.contentEditable = 'false';
                    const newContent = el.textContent.trim() || 'Text';
                    el.textContent = newContent;
                    if (ov.content !== newContent) {
                        saveUndo();
                        ov.content = newContent;
                    }
                };
                el.onkeydown = e => {
                    if (e.key === 'Enter') { e.preventDefault(); el.blur(); }
                };
                el.ondblclick = e => {
                    e.stopPropagation();
                    el.contentEditable = 'true';
                    el.focus();
                    selectAllText(el);
                };
            } else {
                el.textContent = ov.content;
                el.style.fontSize = pxSize + 'px';
            }

            el.onmousedown = e => startOvDrag(e, ov);
            el.ontouchstart = e => startOvTouch(e, ov);
            el.onclick = e => {
                e.stopPropagation();
                if (ovDrag.justDragged) {
                    ovDrag.justDragged = false;
                    return;
                }
                if (ovDrag.wasSelected && ov.type === 'text' && el.contentEditable !== 'true') {
                    el.contentEditable = 'true';
                    el.focus();
                    selectAllText(el);
                } else {
                    selectOv(ov.id);
                }
            };

            d.ovLayer.appendChild(el);
        });
    }

    let ovDrag = { on: false, moved: false, justDragged: false, wasSelected: false, ov: null, sx: 0, sy: 0, ox: 0, oy: 0 };

    function startOvDrag(e, ov) {
        const el = e.currentTarget;
        if (el.contentEditable === 'true') return;
        e.preventDefault();
        e.stopPropagation();
        const wasSelected = selOvId === ov.id;
        selectOv(ov.id);
        ovDrag = { on: true, moved: false, justDragged: false, wasSelected, ov, sx: e.clientX, sy: e.clientY, ox: ov.x, oy: ov.y };
        document.addEventListener('mousemove', moveOvDrag);
        document.addEventListener('mouseup', endOvDrag);
    }

    function moveOvDrag(e) {
        if (!ovDrag.on) return;
        const pxDx = e.clientX - ovDrag.sx;
        const pxDy = e.clientY - ovDrag.sy;
        if (!ovDrag.moved) {
            if (Math.abs(pxDx) < 3 && Math.abs(pxDy) < 3) return;
            ovDrag.moved = true;
            saveUndo();
        }
        const r = d.editorImgWrap.getBoundingClientRect();
        ovDrag.ov.x = Math.max(2, Math.min(98, ovDrag.ox + pxDx / r.width * 100));
        ovDrag.ov.y = Math.max(2, Math.min(98, ovDrag.oy + pxDy / r.height * 100));
        const el = d.ovLayer.querySelector(`[data-id="${ovDrag.ov.id}"]`);
        if (el) { el.style.left = ovDrag.ov.x + '%'; el.style.top = ovDrag.ov.y + '%'; }
    }

    function endOvDrag() {
        const didMove = ovDrag.moved;
        ovDrag.on = false;
        ovDrag.justDragged = didMove;
        if (didMove) setTimeout(() => { ovDrag.justDragged = false; }, 50);
        document.removeEventListener('mousemove', moveOvDrag);
        document.removeEventListener('mouseup', endOvDrag);
        if (didMove && editIdx >= 0 && photos[editIdx]) {
            generateFinal(photos[editIdx]).then(() => render());
        }
    }

    function startOvTouch(e, ov) {
        const el = e.currentTarget;
        if (el.contentEditable === 'true') return;
        e.stopPropagation();
        const wasSelected = selOvId === ov.id;
        selectOv(ov.id);
        const t = e.touches[0];
        ovDrag = { on: true, moved: false, justDragged: false, wasSelected, ov, sx: t.clientX, sy: t.clientY, ox: ov.x, oy: ov.y };
        const onMove = ev => {
            ev.preventDefault();
            const tt = ev.touches[0];
            const pxDx = tt.clientX - ovDrag.sx;
            const pxDy = tt.clientY - ovDrag.sy;
            if (!ovDrag.moved) {
                if (Math.abs(pxDx) < 3 && Math.abs(pxDy) < 3) return;
                ovDrag.moved = true;
                saveUndo();
            }
            const r = d.editorImgWrap.getBoundingClientRect();
            ovDrag.ov.x = Math.max(2, Math.min(98, ovDrag.ox + pxDx / r.width * 100));
            ovDrag.ov.y = Math.max(2, Math.min(98, ovDrag.oy + pxDy / r.height * 100));
            const item = d.ovLayer.querySelector(`[data-id="${ovDrag.ov.id}"]`);
            if (item) { item.style.left = ovDrag.ov.x + '%'; item.style.top = ovDrag.ov.y + '%'; }
        };
        const onEnd = () => {
            const didMove = ovDrag.moved;
            ovDrag.on = false;
            ovDrag.justDragged = didMove;
            if (didMove) setTimeout(() => { ovDrag.justDragged = false; }, 50);
            document.removeEventListener('touchmove', onMove);
            document.removeEventListener('touchend', onEnd);
            document.removeEventListener('touchcancel', onEnd);
            if (didMove && editIdx >= 0 && photos[editIdx]) {
                generateFinal(photos[editIdx]).then(() => render());
            }
        };
        document.addEventListener('touchmove', onMove, { passive: false });
        document.addEventListener('touchend', onEnd);
        document.addEventListener('touchcancel', onEnd);
    }

    let photoDrag = { on: false, sx: 0, sy: 0, ox: 0, oy: 0 };

    function applyPhotoPanDelta(photo, dx, dy, r) {
        const rot = photo.rotation || 0;
        let tw = editImgW, th = editImgH;
        if (rot === 90 || rot === 270) { tw = editImgH; th = editImgW; }

        const scale = photo.crop.scale || 1.0;
        const fit = photo.crop.fit || 'crop';

        if (fit === 'crop') {
            const sSize = Math.min(tw, th) / scale;
            const deltaX = (dx * sSize) / (r.width * tw);
            const deltaY = (dy * sSize) / (r.height * th);
            photo.crop.x = photoDrag.ox - deltaX;
            photo.crop.y = photoDrag.oy - deltaY;
            clampCropCenter(photo);
        } else {
            photo.crop.x = Math.max(0, Math.min(1, photoDrag.ox - dx / r.width));
            photo.crop.y = Math.max(0, Math.min(1, photoDrag.oy - dy / r.height));
        }
        renderPhotoDragPreview(photo);
    }

    function startPhotoDrag(e) {
        if (editIdx < 0 || !photos[editIdx]) return;
        const photo = photos[editIdx];
        ensurePhotoDefaults(photo);
        e.preventDefault();
        e.stopPropagation();
        saveUndo();
        photoDrag = { on: true, sx: e.clientX, sy: e.clientY, ox: photo.crop.x, oy: photo.crop.y };
        document.addEventListener('mousemove', movePhotoDrag);
        document.addEventListener('mouseup', endPhotoDrag);
    }

    function movePhotoDrag(e) {
        if (!photoDrag.on || editIdx < 0 || !photos[editIdx]) return;
        const r = d.editorImgWrap.getBoundingClientRect();
        applyPhotoPanDelta(photos[editIdx], e.clientX - photoDrag.sx, e.clientY - photoDrag.sy, r);
    }

    function endPhotoDrag() {
        photoDrag.on = false;
        document.removeEventListener('mousemove', movePhotoDrag);
        document.removeEventListener('mouseup', endPhotoDrag);
        if (editIdx >= 0 && photos[editIdx]) reprocessPhoto(photos[editIdx]);
    }

    function startPhotoTouch(e) {
        if (editIdx < 0 || !photos[editIdx]) return;
        const photo = photos[editIdx];
        ensurePhotoDefaults(photo);
        e.stopPropagation();
        saveUndo();
        const t = e.touches[0];
        photoDrag = { on: true, sx: t.clientX, sy: t.clientY, ox: photo.crop.x, oy: photo.crop.y };

        const onMove = ev => {
            if (!photoDrag.on || editIdx < 0 || !photos[editIdx]) return;
            ev.preventDefault();
            const tt = ev.touches[0];
            const r = d.editorImgWrap.getBoundingClientRect();
            applyPhotoPanDelta(photos[editIdx], tt.clientX - photoDrag.sx, tt.clientY - photoDrag.sy, r);
        };
        const onEnd = () => {
            photoDrag.on = false;
            document.removeEventListener('touchmove', onMove);
            document.removeEventListener('touchend', onEnd);
            if (editIdx >= 0 && photos[editIdx]) reprocessPhoto(photos[editIdx]);
        };
        document.addEventListener('touchmove', onMove, { passive: false });
        document.addEventListener('touchend', onEnd);
    }

    function selectAllText(el) {
        const range = document.createRange();
        range.selectNodeContents(el);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
    }

    function removePhoto(id) {
        saveUndo();
        photos = photos.filter(p => p.id !== id);
        render();
    }

    function clearAll() {
        if (!photos.length || !confirm('Remove all photos from the tray?')) return;
        saveUndo();
        photos = [];
        render();
    }

    function shuffle() {
        if (photos.length < 2) return;
        saveUndo();
        for (let i = photos.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [photos[i], photos[j]] = [photos[j], photos[i]];
        }
        render();
        showToast('Shuffled');
    }

    function movePhoto(from, to) {
        if (from === to || from < 0 || to < 0 || from >= photos.length || to >= photos.length) return;
        saveUndo();
        const [item] = photos.splice(from, 1);
        photos.splice(to, 0, item);
        render();
    }

    function toggleCutMarks() {
        showCutMarks = !showCutMarks;
        localStorage.setItem('polaroid_cuts', showCutMarks ? '1' : '0');
        d.cutMarksBtn.classList.toggle('active', showCutMarks);
        renderPages();
    }

    function toggleScrapbookTilt() {
        scrapbookTilt = !scrapbookTilt;
        localStorage.setItem('polaroid_tilt', scrapbookTilt ? '1' : '0');
        d.scrapbookBtn.classList.toggle('active', scrapbookTilt);
        renderPages();
    }

    function getCaptionFontStyle(fontName) {
        if (fontName === 'Space Mono') return "'Space Mono', monospace";
        if (fontName === 'Inter') return "'Inter', sans-serif";
        return "'Caveat', cursive";
    }

    function render() {
        const has = photos.length > 0;
        d.empty.classList.toggle('hidden', has);
        d.studioWorkspace.classList.toggle('hidden', !has);
        if (has) {
            renderStrip();
            renderPages();
        }
        d.count.textContent = photos.length;
        const total = Math.max(1, Math.ceil(photos.length / PER_PAGE));
        d.pageInfo.textContent = total === 1 ? '1 page' : `${total} pages`;
        saveToStorage();
    }

    function renderStrip() {
        d.strip.innerHTML = '';
        photos.forEach((p, i) => {
            const el = document.createElement('div');
            el.className = 'strip-item';
            el.dataset.index = i;
            el.draggable = true;
            const tilt = ((p.id % 5) - 2) * 1.1;
            el.style.transform = `rotate(${tilt}deg)`;

            const displayUrl = p.finalUrl || p.dataUrl;
            const badge = p.overlays?.length ? `${p.filter} +${p.overlays.length}` : p.filter;
            const theme = THEMES[p.frameTheme || 'classic'] || THEMES.classic;
            const capFont = getCaptionFontStyle(p.captionFont);

            el.innerHTML =
                `<span class="strip-num">${i + 1}</span>` +
                `<button class="strip-rm" data-id="${p.id}" title="Remove">✕</button>` +
                `<div class="strip-pol" style="background:${theme.bg};border-color:${theme.border}">` +
                `<img src="${displayUrl}" alt="Photo ${i + 1}">` +
                `<div class="strip-caption" style="color:${theme.text};font-family:${capFont}">${esc(p.caption || '')}</div>` +
                `</div>` +
                `<span class="strip-badge">${esc(badge)}</span>`;

            el.querySelector('.strip-rm').onclick = e => { e.stopPropagation(); removePhoto(p.id); };
            el.querySelector('.strip-pol').onclick = () => openEditor(i);

            el.addEventListener('dragstart', onDS);
            el.addEventListener('dragend', onDE);
            el.addEventListener('dragover', e => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; });
            el.addEventListener('dragenter', onDEn);
            el.addEventListener('dragleave', e => e.currentTarget.classList.remove('drag-over'));
            el.addEventListener('drop', onDr);
            el.addEventListener('touchstart', onTS, { passive: true });
            el.addEventListener('touchmove', onTM, { passive: false });
            el.addEventListener('touchend', onTE);
            el.addEventListener('touchcancel', onTE);

            d.strip.appendChild(el);
        });

        const addCard = document.createElement('button');
        addCard.className = 'strip-add-card';
        addCard.title = 'Add more photos';
        addCard.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg><span>Add Photos</span>';
        addCard.onclick = () => d.fileIn.click();
        d.strip.appendChild(addCard);
    }

    function renderPages() {
        d.pages.innerHTML = '';
        const total = Math.max(1, Math.ceil(photos.length / PER_PAGE));
        for (let pg = 0; pg < total; pg++) {
            const page = document.createElement('div');
            page.className = 'a4' + (showCutMarks ? ' show-cuts' : '');
            const grid = document.createElement('div');
            grid.className = `a4-grid grid-${PER_PAGE}`;
            const start = pg * PER_PAGE;

            for (let i = start; i < start + PER_PAGE && i < photos.length; i++) {
                const p = photos[i];
                const pol = document.createElement('div');
                pol.className = 'pol';
                pol.dataset.index = i;
                pol.title = 'Click to edit';
                const displayUrl = p.finalUrl || p.dataUrl;
                const theme = THEMES[p.frameTheme || 'classic'] || THEMES.classic;
                const capFont = getCaptionFontStyle(p.captionFont);
                const capSize = p.captionFont === 'Caveat' ? '' : 'font-size:clamp(0.45rem, 1.05vw, 0.72rem);';

                pol.style.background = theme.bg;
                pol.style.borderColor = theme.border;
                if (scrapbookTilt) {
                    const deg = ((p.id % 5) - 2) * 1.4;
                    pol.style.setProperty('--tilt', `${deg}deg`);
                }
                pol.innerHTML =
                    `<div class="pol-img"><img src="${displayUrl}" alt="Photo ${i + 1}"></div>` +
                    `<div class="pol-bottom">${p.caption ? `<span class="pol-cap" style="color:${theme.text};font-family:${capFont};${capSize}">${esc(p.caption)}</span>` : ''}</div>`;

                pol.onclick = () => openEditor(i);
                grid.appendChild(pol);
            }
            page.appendChild(grid);
            if (total > 1) {
                const num = document.createElement('span');
                num.className = 'a4-num';
                num.textContent = `${pg + 1} / ${total}`;
                page.appendChild(num);
            }
            d.pages.appendChild(page);
        }
    }

    function esc(s) {
        const div = document.createElement('div');
        div.textContent = s;
        return div.innerHTML;
    }

    function triggerDownload(url, filename) {
        const link = document.createElement('a');
        link.download = filename;
        link.href = url;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    async function ensureFontsLoaded() {
        if (!document.fonts) return;
        try {
            await Promise.all([
                document.fonts.load('600 32px Caveat'),
                document.fonts.load('700 32px "Space Mono"'),
                document.fonts.ready
            ]);
        } catch {}
    }

    async function downloadPages() {
        if (!photos.length) return;
        showToast('Preparing 300 DPI print sheet…');
        await ensureFontsLoaded();
        const DPI = 300, mm = v => Math.round(v * DPI / 25.4);
        const W = mm(210), H = mm(297), PAD = mm(10);

        const SIZES_MAP = {
            6: { pw: mm(70), ph: mm(85), cols: 2, rows: 3 },
            4: { pw: mm(85), ph: mm(103), cols: 2, rows: 2 },
            2: { pw: mm(120), ph: mm(145), cols: 1, rows: 2 },
            1: { pw: mm(150), ph: mm(182), cols: 1, rows: 1 }
        };

        const mode = SIZES_MAP[PER_PAGE] || SIZES_MAP[6];
        const PW = mode.pw, PH = mode.ph, cols = mode.cols, rows = mode.rows;
        const IM = Math.round(PW * 0.057);
        const IS = Math.round(PW * 0.886);
        const BOT = PH - IS - IM * 2;

        const gX = cols > 1 ? ((W - PAD * 2) - PW * cols) / (cols + 1) : (W - PW) / 2 - PAD;
        const gY = rows > 1 ? ((H - PAD * 2) - PH * rows) / (rows + 1) : (H - PH) / 2 - PAD;

        const total = Math.ceil(photos.length / PER_PAGE);
        for (let pg = 0; pg < total; pg++) {
            const c = document.createElement('canvas');
            c.width = W; c.height = H;
            const ctx = c.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, W, H);
            const start = pg * PER_PAGE;
            const proms = [];

            for (let i = start; i < start + PER_PAGE && i < photos.length; i++) {
                const slot = i - start;
                const col = slot % cols;
                const row = Math.floor(slot / cols);
                const px = PAD + gX + col * (PW + gX);
                const py = PAD + gY + row * (PH + gY);
                const tiltDeg = scrapbookTilt ? ((photos[i].id % 5) - 2) * 1.4 : 0;
                proms.push(drawPolOnCanvas(ctx, photos[i], px, py, PW, PH, IM, IS, BOT, showCutMarks, tiltDeg));
            }
            await Promise.all(proms);
            triggerDownload(c.toDataURL('image/png'), `polaroids-page-${pg + 1}.png`);
            if (pg < total - 1) await new Promise(r => setTimeout(r, 180));
        }
        showToast(`Downloaded ${total} ${total === 1 ? 'page' : 'pages'}`);
    }

    function drawPolOnCanvas(ctx, photo, x, y, pw, ph, margin, imgSz, bot, withCuts = false, tiltDeg = 0) {
        return new Promise(resolve => {
            const finish = img => {
                ctx.save();
                if (tiltDeg) {
                    ctx.translate(x + pw / 2, y + ph / 2);
                    ctx.rotate(tiltDeg * Math.PI / 180);
                    ctx.translate(-(x + pw / 2), -(y + ph / 2));
                }
                const theme = THEMES[photo.frameTheme || 'classic'] || THEMES.classic;
                ctx.fillStyle = theme.bg;
                ctx.fillRect(x, y, pw, ph);
                ctx.strokeStyle = theme.border;
                ctx.lineWidth = Math.max(1, Math.round(pw * 0.0015));
                ctx.strokeRect(x, y, pw, ph);

                if (withCuts) {
                    ctx.save();
                    ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
                    ctx.lineWidth = Math.max(2, Math.round(pw * 0.002));
                    const tick = Math.round(pw * 0.03);
                    const pad = Math.round(pw * 0.015);
                    const corners = [
                        [x - pad, y - pad, -1, -1],
                        [x + pw + pad, y - pad, 1, -1],
                        [x - pad, y + ph + pad, -1, 1],
                        [x + pw + pad, y + ph + pad, 1, 1]
                    ];
                    corners.forEach(([cx, cy, dx, dy]) => {
                        ctx.beginPath();
                        ctx.moveTo(cx, cy);
                        ctx.lineTo(cx + dx * tick, cy);
                        ctx.moveTo(cx, cy);
                        ctx.lineTo(cx, cy + dy * tick);
                        ctx.stroke();
                    });
                    ctx.restore();
                }

                if (img) ctx.drawImage(img, x + margin, y + margin, imgSz, imgSz);
                if (photo.caption) {
                    ctx.save();
                    const fontName = photo.captionFont || 'Caveat';
                    const fontScale = fontName === 'Caveat' ? 0.46 : 0.28;
                    ctx.font = `600 ${Math.round(bot * fontScale)}px ${getCaptionFontStyle(fontName)}`;
                    ctx.fillStyle = theme.text;
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(photo.caption, x + pw / 2, y + margin + imgSz + bot / 2, pw - margin * 2);
                    ctx.restore();
                }
                ctx.restore();
                resolve();
            };

            const img = new Image();
            img.onload = () => finish(img);
            img.onerror = () => finish(null);
            img.src = photo.finalUrl || photo.dataUrl;
        });
    }

    function onDS(e) {
        dragIdx = +e.currentTarget.dataset.index;
        e.currentTarget.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', dragIdx);
    }
    function onDE(e) {
        e.currentTarget.classList.remove('dragging');
        dragIdx = null;
        document.querySelectorAll('.strip-item.drag-over').forEach(el => el.classList.remove('drag-over'));
    }
    function onDEn(e) {
        e.preventDefault();
        if (+e.currentTarget.dataset.index !== dragIdx) e.currentTarget.classList.add('drag-over');
    }
    function onDr(e) {
        e.preventDefault();
        e.currentTarget.classList.remove('drag-over');
        const to = +e.currentTarget.dataset.index;
        if (dragIdx !== null && dragIdx !== to) movePhoto(dragIdx, to);
    }

    let tch = { on: false, sx: 0, sy: 0, el: null, clone: null, timer: null };
    function onTS(e) {
        const el = e.currentTarget, t = e.touches[0];
        tch.sx = t.clientX; tch.sy = t.clientY; tch.el = el; tch.on = false;
        tch.timer = setTimeout(() => {
            tch.on = true;
            el.classList.add('dragging');
            dragIdx = +el.dataset.index;
            const cl = el.cloneNode(true);
            cl.style.cssText = `position:fixed;z-index:9999;pointer-events:none;opacity:0.85;transform:scale(1.06) rotate(2deg);width:${el.offsetWidth}px`;
            document.body.appendChild(cl);
            tch.clone = cl;
            posCl(t.clientX, t.clientY);
            if (navigator.vibrate) navigator.vibrate(25);
        }, 300);
    }
    function onTM(e) {
        if (!tch.on) {
            const t = e.touches[0];
            if (Math.abs(t.clientX - tch.sx) > 10 || Math.abs(t.clientY - tch.sy) > 10) clearTimeout(tch.timer);
            return;
        }
        e.preventDefault();
        const t = e.touches[0];
        posCl(t.clientX, t.clientY);
        if (tch.clone) tch.clone.style.display = 'none';
        const below = document.elementFromPoint(t.clientX, t.clientY);
        if (tch.clone) tch.clone.style.display = '';
        document.querySelectorAll('.strip-item.drag-over').forEach(el => el.classList.remove('drag-over'));
        const target = below?.closest('.strip-item');
        if (target && +target.dataset.index !== dragIdx) target.classList.add('drag-over');
    }
    function onTE(e) {
        clearTimeout(tch.timer);
        if (!tch.on) return;
        const t = e.changedTouches[0];
        if (tch.clone) tch.clone.style.display = 'none';
        const below = document.elementFromPoint(t.clientX, t.clientY);
        if (tch.clone) { tch.clone.remove(); tch.clone = null; }
        const target = below?.closest('.strip-item');
        if (target) {
            const to = +target.dataset.index;
            if (dragIdx !== null && dragIdx !== to) movePhoto(dragIdx, to);
        }
        if (tch.el) tch.el.classList.remove('dragging');
        document.querySelectorAll('.strip-item.drag-over').forEach(el => el.classList.remove('drag-over'));
        tch.on = false;
        dragIdx = null;
    }
    function posCl(x, y) {
        if (!tch.clone) return;
        tch.clone.style.left = (x - tch.clone.offsetWidth / 2) + 'px';
        tch.clone.style.top = (y - tch.clone.offsetHeight / 2) + 'px';
    }

    let toastTimer = null;
    function showToast(msg) {
        d.toast.textContent = msg;
        d.toast.classList.remove('hidden');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => d.toast.classList.add('hidden'), 2200);
    }

    function onPhotoContextMenu(e) {
        const item = e.target.closest('.strip-item, .pol');
        if (!item) return;
        e.preventDefault();
        e.stopPropagation();
        showContextMenu(e.clientX, e.clientY, +item.dataset.index);
    }

    function showContextMenu(x, y, idx) {
        ctxActiveIdx = idx;
        activePolDownloadUrl = null;
        prepareSinglePolaroid(idx);
        d.ctxMenu.classList.remove('hidden');
        d.ctxMoveLeft.disabled = idx === 0;
        d.ctxMoveRight.disabled = idx === photos.length - 1;

        const mw = d.ctxMenu.offsetWidth;
        const mh = d.ctxMenu.offsetHeight;
        let px = x, py = y;
        if (px + mw > window.innerWidth) px = window.innerWidth - mw - 8;
        if (py + mh > window.innerHeight) py = window.innerHeight - mh - 8;
        d.ctxMenu.style.left = px + 'px';
        d.ctxMenu.style.top = py + 'px';
    }

    function hideContextMenu() {
        ctxActiveIdx = -1;
        d.ctxMenu.classList.add('hidden');
    }

    function rotatePhoto(idx, deg = 90) {
        if (idx < 0 || !photos[idx]) return;
        saveUndo();
        photos[idx].rotation = ((photos[idx].rotation || 0) + deg) % 360;
        reprocessPhoto(photos[idx]);
    }

    function duplicatePhoto(idx) {
        if (idx < 0 || !photos[idx]) return;
        saveUndo();
        const orig = photos[idx];
        const copy = {
            ...orig,
            id: nextId++,
            overlays: JSON.parse(JSON.stringify(orig.overlays || [])),
            crop: JSON.parse(JSON.stringify(orig.crop || { x: 0.5, y: 0.5, scale: 1.0, fit: 'crop' })),
            adjust: JSON.parse(JSON.stringify(orig.adjust || { brightness: 0, contrast: 0, saturation: 0, vignette: 25, grain: 0 }))
        };
        photos.splice(idx + 1, 0, copy);
        render();
        showToast('Photo duplicated');
    }

    const dbName = 'PolaroidStudioDB';
    const storeName = 'photos';

    function getDB() {
        return new Promise((resolve, reject) => {
            const req = indexedDB.open(dbName, 1);
            req.onupgradeneeded = () => req.result.createObjectStore(storeName, { keyPath: 'id' });
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    }

    function saveToStorage() {
        const snapshot = photos.map((p, idx) => ({ ...p, order: idx }));
        storageQueue = storageQueue.then(async () => {
            try {
                const db = await getDB();
                const tx = db.transaction(storeName, 'readwrite');
                const store = tx.objectStore(storeName);
                store.clear();
                snapshot.forEach(p => store.put(p));
                await new Promise((res, rej) => {
                    tx.oncomplete = res;
                    tx.onerror = () => rej(tx.error);
                    tx.onabort = () => rej(tx.error);
                });
            } catch (err) {
                console.error('IndexedDB save failed', err);
            }
        });
        return storageQueue;
    }

    async function loadFromStorage() {
        try {
            const db = await getDB();
            const tx = db.transaction(storeName, 'readonly');
            const store = tx.objectStore(storeName);
            const loaded = await new Promise((res, rej) => {
                const req = store.getAll();
                req.onsuccess = () => res(req.result || []);
                req.onerror = rej;
            });
            loaded.sort((a, b) => (a.order ?? a.id) - (b.order ?? b.id));
            photos = loaded;
            if (photos.length) {
                nextId = Math.max(...photos.map(p => p.id)) + 1;
                let maxOv = 0;
                photos.forEach(p => {
                    ensurePhotoDefaults(p);
                    p.overlays?.forEach(ov => { if (ov.id > maxOv) maxOv = ov.id; });
                });
                nextOvId = maxOv + 1;
            }
            render();
        } catch (err) {
            console.error('IndexedDB load failed', err);
            render();
        }
    }

    async function prepareSinglePolaroid(idx) {
        if (idx < 0 || !photos[idx]) return;
        await ensureFontsLoaded();
        if (ctxActiveIdx !== idx) return;
        const c = document.createElement('canvas');
        const pw = 826, ph = 1004;
        const margin = Math.round(pw * 0.057);
        const imgSz = Math.round(pw * 0.886);
        const bot = ph - imgSz - margin * 2;
        c.width = pw; c.height = ph;
        const ctx = c.getContext('2d');
        await drawPolOnCanvas(ctx, photos[idx], 0, 0, pw, ph, margin, imgSz, bot, false);
        if (ctxActiveIdx === idx) activePolDownloadUrl = c.toDataURL('image/png');
    }

    async function downloadSinglePolaroid(idx) {
        if (idx < 0 || !photos[idx]) return;
        showToast('Downloading Polaroid…');
        await ensureFontsLoaded();
        if (idx === editIdx) {
            photos[idx].caption = d.captionIn.value.trim();
            await generateFinal(photos[idx]);
        }
        const c = document.createElement('canvas');
        const pw = 826, ph = 1004;
        const margin = Math.round(pw * 0.057);
        const imgSz = Math.round(pw * 0.886);
        const bot = ph - imgSz - margin * 2;
        c.width = pw; c.height = ph;
        const ctx = c.getContext('2d');
        await drawPolOnCanvas(ctx, photos[idx], 0, 0, pw, ph, margin, imgSz, bot, false);
        triggerDownload(c.toDataURL('image/png'), `polaroid-${photos[idx].id}.png`);
    }

    init();
})();
