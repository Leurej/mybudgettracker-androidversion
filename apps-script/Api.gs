/**
 * Api.gs - ADD THIS AS A NEW FILE in Apps Script (File > + > Script, name it Api).
 * It lets the Android app (or any page outside Apps Script) call the SAME functions in Functions.gs.
 * Functions.gs, Design.html logic and the Google Sheet stay exactly as they are.
 *
 * ONE-TIME SETUP
 *  1. Project Settings (gear icon) > Script properties > Add script property:
 *       name  = API_KEY
 *       value = a passcode only you know (long and random is best)
 *  2. Deploy > Manage deployments > edit (pencil) > Version: New version >
 *       Execute as: Me  |  Who has access: Anyone   > Deploy
 *     (the passcode, not the Google login, is what protects your data)
 *  3. Copy the Web app URL that ends in /exec - the app asks for it on first open.
 *
 * AUTO-UPDATE: the phone app downloads Design.html from here (see getApp below). To release an update:
 *  edit Design.html > Deploy > Manage deployments > pencil > New version > Deploy. Open the app; it updates itself.
 */

/** Sends the newest Design.html to the phone app. If the app already has this version it only gets { same: true }. */
function getApp(have) {
  const html = HtmlService.createHtmlOutputFromFile('Design').getContent();
  const v = Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, html, Utilities.Charset.UTF_8)).slice(0, 12);
  return v === have ? { v: v, same: true } : { v: v, html: html };
}

// Functions the app is known to use. Each one is looked up only when called, so deleting or renaming a
// function in Functions.gs can never break the others.
function apiFns_() {
  return {
    getApp: function () { return getApp.apply(null, arguments); },
    ackReminder: function () { return ackReminder.apply(null, arguments); },
    addBorrow: function () { return addBorrow.apply(null, arguments); },
    addCard: function () { return addCard.apply(null, arguments); },
    addCategory: function () { return addCategory.apply(null, arguments); },
    addEntry: function () { return addEntry.apply(null, arguments); },
    addEssential: function () { return addEssential.apply(null, arguments); },
    addLoan: function () { return addLoan.apply(null, arguments); },
    addMB: function () { return addMB.apply(null, arguments); },
    addPayment: function () { return addPayment.apply(null, arguments); },
    addPurchase: function () { return addPurchase.apply(null, arguments); },
    archiveEntries: function () { return archiveEntries.apply(null, arguments); },
    archiveMisc: function () { return archiveMisc.apply(null, arguments); },
    completeTask: function () { return completeTask.apply(null, arguments); },
    confirmMail: function () { return confirmMail.apply(null, arguments); },
    deleteArchived: function () { return deleteArchived.apply(null, arguments); },
    deleteBorrow: function () { return deleteBorrow.apply(null, arguments); },
    deleteCard: function () { return deleteCard.apply(null, arguments); },
    deleteContact: function () { return deleteContact.apply(null, arguments); },
    deleteEntry: function () { return deleteEntry.apply(null, arguments); },
    deleteEssential: function () { return deleteEssential.apply(null, arguments); },
    deleteLoan: function () { return deleteLoan.apply(null, arguments); },
    deleteMB: function () { return deleteMB.apply(null, arguments); },
    deleteNote: function () { return deleteNote.apply(null, arguments); },
    deletePayment: function () { return deletePayment.apply(null, arguments); },
    deletePurchase: function () { return deletePurchase.apply(null, arguments); },
    deleteTask: function () { return deleteTask.apply(null, arguments); },
    dismissMail: function () { return dismissMail.apply(null, arguments); },
    dismissMails: function () { return dismissMails.apply(null, arguments); },
    emailTasksNow: function () { return emailTasksNow.apply(null, arguments); },
    getData: function () { return getData.apply(null, arguments); },
    getMails: function () { return getMails.apply(null, arguments); },
    getPhoto: function () { return getPhoto.apply(null, arguments); },
    importArchived: function () { return importArchived.apply(null, arguments); },
    restoreArchived: function () { return restoreArchived.apply(null, arguments); },
    saveNote: function () { return saveNote.apply(null, arguments); },
    saveTask: function () { return saveTask.apply(null, arguments); },
    scanEmails: function () { return scanEmails.apply(null, arguments); },
    serverTime: function () { return serverTime.apply(null, arguments); },
    setCategoryColor: function () { return setCategoryColor.apply(null, arguments); },
    setDone: function () { return setDone.apply(null, arguments); },
    setNotePin: function () { return setNotePin.apply(null, arguments); },
    setPref: function () { return setPref.apply(null, arguments); },
    setTaskEmail: function () { return setTaskEmail.apply(null, arguments); },
    settleTithes: function () { return settleTithes.apply(null, arguments); },
    updateBorrow: function () { return updateBorrow.apply(null, arguments); },
    updateCard: function () { return updateCard.apply(null, arguments); },
    updateEntry: function () { return updateEntry.apply(null, arguments); },
    updateEssential: function () { return updateEssential.apply(null, arguments); },
    updateLoan: function () { return updateLoan.apply(null, arguments); },
    updateMB: function () { return updateMB.apply(null, arguments); },
    updatePurchase: function () { return updatePurchase.apply(null, arguments); }
  };
}

// Finds a function by name anywhere in your project (function or const/let arrow function).
function apiLookup_(name) {
  const g = (typeof globalThis !== 'undefined') ? globalThis : this;
  let fn = g[name];
  if (typeof fn !== 'function') {
    try { fn = (0, eval)(name); } catch (e) { fn = null; }   // name was already checked: letters, digits and _ only
  }
  return fn;
}

// Finds the function to run. Known ones first, then ANY other function you define in your project (the same
// ones google.script.run could always call), so new features in Functions.gs work without editing this file.
// Blocked: names ending in _ (private), doGet/doPost, and built-ins.
function apiResolve_(name) {
  if (typeof name !== 'string' || !/^[A-Za-z][A-Za-z0-9_]*$/.test(name)) return null;
  if (/_$/.test(name) || name === 'doGet' || name === 'doPost') return null;
  const known = apiFns_();
  if (Object.prototype.hasOwnProperty.call(known, name)) return known[name];
  if (name in Object.prototype) return null;
  const fn = apiLookup_(name);
  if (typeof fn !== 'function' || /\[native code\]/.test(Function.prototype.toString.call(fn))) return null;
  return fn;
}

// Functions that must never be callable from outside (setup / account management / triggers).
const API_BLOCK_ = { authorizeDrive:1, authorizeGmail:1, installEmailTrigger:1, removeEmailTrigger:1, scanEmailsTrigger:1, emailDueTasks:1, secAddAccount:1, secLogoutAll:1, secSetSingle:1 };

function safeEq_(a, b) {   // constant-time compare so the key can't be guessed by timing
  a = String(a || ''); b = String(b || '');
  let d = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return d === 0;
}

function doPost(e) {
  let res;
  try {
    const props = PropertiesService.getScriptProperties();
    const cache = CacheService.getScriptCache();
    if (Number(cache.get('api_fail') || 0) >= 20) throw new Error('Too many wrong keys. Try again in 10 minutes.');
    const req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const key = props.getProperty('API_KEY');
    if (!key || !safeEq_(req.key, key)) {
      cache.put('api_fail', String(Number(cache.get('api_fail') || 0) + 1), 600);
      throw new Error('Unauthorized');
    }
    if (API_BLOCK_[req.fn]) throw new Error('Not allowed from the app: ' + req.fn);
    const fn = apiResolve_(req.fn);
    if (!fn) throw new Error('Function "' + req.fn + '" was not found in your Apps Script project. Paste your latest Functions.gs and deploy a New version.');
    const data = fn.apply(null, Array.isArray(req.args) ? req.args : []);
    res = { ok: true, data: data === undefined ? null : data };
  } catch (err) {
    res = { ok: false, error: String((err && err.message) || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(res)).setMimeType(ContentService.MimeType.JSON);
}
