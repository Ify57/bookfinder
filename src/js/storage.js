const favouriteskey = 'favourites';
export function getFavourites()
{
    const favourites =  localStorage.getItem(favouriteskey);
    return favourites ? JSON.parse(favourites) : [];
}
export function saveFavourites(favourites)
{
    localStorage.setItem(favouriteskey, JSON.stringify(favourites));
}
export function addandremove(book)
{
    const favourites = getFavourites();
    const alreadyExists = favourites.some((favourite) => favourite.id ===book.id);
    let updatedFavourites;
    if(alreadyExists)
    {
        updatedFavourites = favourites.filter((favourite) => favourite.id !== book.id);
    }else
    {
    updatedFavourites = [...favourites, book];
}
    saveFavourites(updatedFavourites);
    return !alreadyExists;
}
const readinglistkey = "readinglist";

export function getReadingList(){
    const readinglist = localStorage.getItem(readinglistkey);
    return readinglist ? JSON.parse(readinglist) : [];;
} 
export function savereadinglist(readinglist){
    localStorage.setItem(readinglistkey, JSON.stringify(readinglist));
}

export function addandremovefromreadinglist(book)
{
    const readinglist = getReadingList();
    const alreadyexists = readinglist.some(
        (readingbook) => readingbook.id === book.id
    );
    let updatedreadinglist;
    if(alreadyexists){
        updatedreadinglist = readinglist.filter((readingbook) => readingbook.id !== book.id);
    }else {
    updatedreadinglist = [
        ...readinglist,
        {
            ...book,
            readingStatus: "Want to Read"
        }
    ];
}
    savereadinglist(updatedreadinglist)
    return !alreadyexists;
}

export function updatereadingstatus(bookId, readingStatus) {
    const readinglist = getReadingList();
    const updatedreadinglist = readinglist.map((readingbook) => {
        if (readingbook.id === bookId) {
            return {
                ...readingbook,
                readingStatus: readingStatus
            };
        }
        return readingbook;
    });

    savereadinglist(updatedreadinglist);
}