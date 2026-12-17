
export const isImage = (url:string) => {
    const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg'];
    const extension = url.split('.').pop().toLowerCase();
    return imageExtensions.includes(extension);
}

export const isVideo = (url:string) => {
    const videoExtensions = ['mp4', 'webm', 'mov', 'avi', 'mkv'];
    const extension = url.split('.').pop().toLowerCase();
    return videoExtensions.includes(extension);
}