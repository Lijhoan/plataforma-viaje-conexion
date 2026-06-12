import DOMHelper from "../helpers/DOMHelper";

export default class ModalLayerSnippet {
    constructor(config) {
        this.container = config.container;
        this.visible = false;
    }
    clear(){
        var me=this,
            container=me.container,
            modalLayerEl=me.modalLayerEl;
            if(modalLayerEl){
                container.removeChild(modalLayerEl);
                me.modalLayerEl = null;
            }
    }
    show() {
        var me=this,
            container=me.container;
        this.clear();
        // var modalLayerElData=DOMHelper.createElementFromString('<div epago-identifier="modal-layer"></div>');
        var modalLayerElData=DOMHelper.createElementFromString('<div epago-identifier="modal-layer"><div class="epago-loading-logos">Estamos procesando tu pago</div><div class="epago-ellipsis"><div></div><div></div><div></div><div></div></div></div>');
        me.modalLayerEl=modalLayerElData[0];
        DOMHelper.appendNode(container, me.modalLayerEl);
        me.visible = true;
    }

    hide() {
        var me=this,
            container=me.container;
        me.clear();
        me.visible = false;
    }
}