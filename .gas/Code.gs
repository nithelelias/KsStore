function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const action = body.action;

    if (action === "createFolder") return createFolder(body.folderName);
    if (action === "uploadImage") return uploadImage(body.folderId, body.fileName, body.mimeType, body.data);
    if (action === "deleteImage") return deleteImage(body.fileId);

    return json({ success: false, message: "Unknown action: " + action });
  } catch (err) {
    Logger.log("error at process  " + err.toString());
    return json({ success: false, message: err.toString() });
  }
}

function createFolder(folderName) {
  if (!folderName) {
    return json({ success: false, message: "folderName is required" });
  }
  const root = DriveApp.getFolderById(ROOT_FOLDER_ID);
  const folder = root.createFolder(folderName);
  return json({
    success: true,
    id: folder.getId(),
    name: folder.getName(),
    url: folder.getUrl(),
  });
}

function uploadImage(folderId, fileName, mimeType, data) {
  if (!folderId || !fileName || !data) {
    return json({ success: false, message: "folderId, fileName, and data are required" });
  }
  const folder = DriveApp.getFolderById(folderId);
  const blob = Utilities.newBlob(Utilities.base64Decode(data), mimeType, fileName);
  const file = folder.createFile(blob);
  return json({
    success: true,
    id: file.getId(),
    name: file.getName(),
    mimeType: file.getMimeType(),
  });
}

function deleteImage(fileId) {
  if (!fileId) {
    return json({ success: false, message: "fileId is required" });
  }
  DriveApp.getFileById(fileId).setTrashed(true);
  return json({ success: true });
}

function json(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function test() {
  const r = createFolder("testi");
  Logger.log(JSON.stringify(r));
}
