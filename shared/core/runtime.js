var Courseware={chapters:{},graphics:{}};
Courseware.start=function(config){
'use strict';
var chapter;
var PRISTINE='<!DOCTYPE html>\n'+document.documentElement.outerHTML;
var DOC=(document.querySelector('meta[name="sjbz-doc"]')||{}).content||'orig';
function $(s,r){return (r||document).querySelector(s);}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
var root=document.documentElement;
function store(k,v){try{localStorage.setItem('sjbz_'+k,String(v));}catch(e){}}
function load(k){try{return localStorage.getItem('sjbz_'+k);}catch(e){return null;}}


/* @include shared/core/deck.js */
/* @include shared/core/reading-position.js */
/* @include shared/tools/ink.js */
/* @include shared/tools/spotlight.js */
/* @include shared/ui/presentation.js */
/* @include shared/tools/formula.js */
/* @include shared/tools/objects.js */
/* @include shared/tools/embedded.js */
/* @include shared/tools/video.js */
/* @include shared/tools/editor-history.js */
/* @include shared/tools/table.js */
/* @include shared/tools/editor.js */
/* @include shared/tools/navigation-input.js */
/* @include shared/tools/ribbon-overflow.js */
/* @include shared/tools/formula-dialog.js */
/* @include shared/core/lifecycle.js */

};
