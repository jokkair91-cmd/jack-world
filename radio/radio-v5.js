/* Jack Radio V5 : regroupe Favoris et Partager sur une seule ligne sous la station choisie */
(function(){
  const fav=document.getElementById('favoriteRadio'), share=document.getElementById('shareRadio');
  if(!fav||!share) return;
  const row=document.createElement('div'); row.className='station-actions';
  fav.before(row); row.append(fav,share);
})();
