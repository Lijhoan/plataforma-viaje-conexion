import DOMHelper from "../helpers/DOMHelper";

export default class CardBrandsSnippet{
    constructor(config){
        this.cardBrandsContainer=config.el;
        this.accept=config.accept;
        this.refresh();
    }
    refresh(brands){
        var brandsDisplayList = DOMHelper.query(this.cardBrandsContainer, '[epago-container^=brand-]');

        for(var i=0; i<brandsDisplayList.length;i++){
            var brandsDisplayItem = brandsDisplayList[i];
            if(this.accept){
                DOMHelper.addClass(brandsDisplayItem,'disable');
            }
            if(brands){
                DOMHelper.addClass(brandsDisplayItem,'hidden');
                DOMHelper.removeClass(brandsDisplayItem,'visible');
            }else{
                DOMHelper.removeClass(brandsDisplayItem,'hidden');
            }
        }
        if(this.accept){
            for(var j=0; j<this.accept.length;j++){
                var acceptItem=this.accept[j];
                var brandElement = DOMHelper.querySingleElement(this.cardBrandsContainer, '[epago-container=brand-'+acceptItem+']');
                DOMHelper.removeClass(brandElement,'disable');
            }
        }
        if(brands){
            for(var i=0; i<brands.length; i++){
                var brandItem = brands[i];
                var brandElement = DOMHelper.querySingleElement(this.cardBrandsContainer, '[epago-container=brand-'+brandItem+']');
                DOMHelper.removeClass(brandElement,'hidden');
                DOMHelper.addClass(brandElement,'visible');
            }
        }
        
    }
}