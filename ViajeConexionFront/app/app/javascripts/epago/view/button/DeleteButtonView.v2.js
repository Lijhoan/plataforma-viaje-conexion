import ElementBaseBehavior from "../../element/behavior/ElementBaseBehavior";
import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";

export default class DeleteButtonView extends ElementBaseBehavior{
    constructor(config){
        super();
        this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
        if(this.config.containerView){
            this.containerView=this.config.containerView;
        }else{
            throw Error('ActionButtonView constructor requires a containerView in config parameter');
        }
        this.initButton();
        this.bindEvents(this.button);
    }
    initButton(){
        var me=this,
            element = DOMHelper.querySingleElement(
                this.containerView.getEl(),
                this.config.selectors.button
            );
        if(element){
            me.button=element;
        }else{
            throw Error('ActionButtonView button is not present');
        }
    }
    onClick(element){
        super.onClick(element);
        
        var me=this,
            config=me.config,
            listeners=config.listeners?config.listeners:{},
            // doAction=listeners.doAction?listeners.doAction:ObjectHelper.emptyFunction;
            // doAction();
            doDeleteAction=listeners.doDeleteAction?listeners.doDeleteAction:ObjectHelper.emptyFunction;
            doDeleteAction();
    }
}
const DEFAULT_CONFIG={
    selectors:{
        button: '[epago-identifier=delete-button]'
    }
}