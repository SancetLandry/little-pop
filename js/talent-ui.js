/* Arbre de talents : chaque nœud est un bouton accessible. */
'use strict';
LittlePop.talentUI=(()=>{
  function init({state,onChange}){
    const $=id=>document.getElementById(id),t=LittlePop.talents;
    const dialog=$('talents-dialog'),tree=$('talent-tree'),message=$('talent-message');
    let selected=state.equipped||'wave';
    const fmt=n=>n.toLocaleString('fr-FR');
    const text=(id,value)=>{const el=$(id);if(el.textContent!==value)el.textContent=value};
    let lastProgress='';
    const costLabel=id=>t.cost(state,id)+' point'+(t.cost(state,id)>1?'s':'');
    function progress(){
      const s=t.stats(state);
      const signature=s.level+':'+s.points+':'+s.progress;
      if(signature===lastProgress)return;lastProgress=signature;
      text('talent-level','Niv. '+s.level);text('talent-points',fmt(s.points));
      text('talent-xp',fmt(s.progress)+' / '+fmt(s.needed)+' XP');
      const bar=$('talent-progress');if(bar.max!==s.needed)bar.max=s.needed;bar.value=s.progress;
    }
    function render(){
      progress();tree.replaceChildren();
      for(const b of t.branches){
        const branch=document.createElement('section');branch.className='talent-branch';branch.style.setProperty('--branch',b.color);
        const heading=document.createElement('h3');heading.textContent=b.name;branch.append(heading);
        for(const [index,n] of b.nodes.entries()){
          const acquired=state.unlocked.includes(n.id),enabled=t.active(state,n.id);
          const btn=document.createElement('button');btn.type='button';btn.className='talent-node';
          btn.dataset.talent=n.id;
          btn.classList.add(acquired?'acquired':t.canUnlock(state,n.id)?'available':'locked');
          if(selected===n.id)btn.classList.add('selected');
          btn.setAttribute('aria-pressed',String(selected===n.id));
          const mark=document.createElement('span');mark.className='talent-mark';mark.textContent=acquired?(enabled?'✓':'Ⅱ'):(index+1);
          const name=document.createElement('strong');name.textContent=n.name;
          const status=document.createElement('small');status.textContent=acquired?(enabled?(n.power?'Équipé':'Actif'):(n.power?'Acquis':'Inactif')):t.level(state.xp)<t.minimum(state,n.id)?'Niv. '+t.minimum(state,n.id):state.unlocked.includes(t.prereq(state,n.id))||!t.prereq(state,n.id)?costLabel(n.id):'Verrouillé';
          btn.append(mark,name,status);btn.onclick=()=>{selected=n.id;message.textContent='';render();tree.querySelector('[data-talent="'+n.id+'"]')?.focus()};
          branch.append(btn);
        }
        tree.append(branch);
      }
      const node=t.get(selected),acquired=state.unlocked.includes(selected);
      $('talent-selected').textContent=node.name;
      $('talent-effect').textContent=node.effect;
      const action=$('talent-action');
      if(acquired){
        const enabled=t.active(state,selected);
        action.textContent=node.power?(enabled?'Déséquiper':'Équiper'):(enabled?'Désactiver':'Activer');action.disabled=false;
        $('talent-prereq').textContent=node.power?'Un seul pouvoir équipé à la fois.':'Acquis · gratuit à activer ou désactiver';
      }else{
        action.textContent='Débloquer · '+costLabel(selected);action.disabled=!t.canUnlock(state,selected);
        $('talent-prereq').textContent=t.prereq(state,selected)&&!state.unlocked.includes(t.prereq(state,selected))?'Requiert : '+t.get(t.prereq(state,selected)).name:t.level(state.xp)<t.minimum(state,selected)?'Requiert : niveau '+t.minimum(state,selected)+' · '+fmt(t.threshold(t.minimum(state,selected)))+' XP':t.stats(state).points<t.cost(state,selected)?'Points insuffisants.':'Talent disponible';
      }
      $('talent-reset').disabled=state.unlocked.length===0;
    }
    $('talent-action').onclick=()=>{
      const acquired=state.unlocked.includes(selected);
      if(acquired?t.toggle(state,selected):t.unlock(state,selected)){
        onChange();message.textContent=acquired?'Talent mis à jour.':'Talent débloqué !';render();
      }
    };
    $('talent-reset').onclick=()=>{
      if(!state.unlocked.length)return;
      // Réinitialisation réversible : tous les points sont rendus, aucun XP perdu.
      t.reset(state);onChange();message.textContent='Tous tes points sont disponibles.';render();
    };
    $('talents-open').onclick=()=>{selected=state.equipped||selected;message.textContent='';render();dialog.showModal()};
    $('talents-close').onclick=()=>dialog.close();
    dialog.addEventListener('close',()=>$('talents-open').focus());
    dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
    return {progress};
  }
  return {init};
})();
