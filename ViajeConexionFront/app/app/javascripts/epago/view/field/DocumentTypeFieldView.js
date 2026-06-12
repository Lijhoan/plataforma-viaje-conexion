import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";
import ElementBaseBehavior from "../../element/behavior/ElementBaseBehavior";
import SelectElementBaseBehavior from "../../element/behavior/SelectElementBaseBehavior";
import StringValidator from "../../validator/StringValidator";
import ErrorDisplayerFieldView from "../displayer/ErrorDisplayerFieldView";

export default class DocumentTypeFieldView extends SelectElementBaseBehavior {
    constructor(config){
        super();
        this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
        if(this.config.paymentForm){
            this.paymentForm=this.config.paymentForm;
            this.localeService=this.paymentForm.localeService;
        }else{
            throw Error('DocumentNumberFieldView constructor requires a paymentForm in config parameter');
        }
        this.initSelect();
        this.initContainer();
        this.initErrorDisplayer();
        this.bindEvents(this.select);
    }

    initSelect(){
        var me=this,
            element = DOMHelper.querySingleElement(
            this.paymentForm.getEl(),
            this.config.selectors.select
        );
        if(element){
            // element.addEventListener('keyup',function(){
            //     me.onKeyPress(element);
            // })
            this.select=element;
        }else{
            throw Error('DocumentTypeFieldView select is not present');
        }
        
    }

    initContainer(){
        var element = DOMHelper.querySingleElement(
            this.paymentForm.getEl(),
            this.config.selectors.container
        );
        if(element){
            this.container=element;
        }else{
            throw Error('DocumentTypeFieldView container is not present');
        }
    }
    initErrorDisplayer(){
        this.errorDisplayer = new ErrorDisplayerFieldView({
            paymentForm: this.config.paymentForm,
            errorDisplayer: this.config.selectors.errorDisplayer
        });
    }
    onChangeValue(select, newValue){
        var me=this,
            config=me.config,
            listeners=config.listeners?config.listeners:{},
            change=listeners.change?listeners.change:ObjectHelper.emptyFunction;
        change(select, newValue);
    }
    validate(){
        DOMHelper.removeClass(this.container,'invalid-field');
        try {
            var value=this.select.options[this.select.selectedIndex].value;
            // if(StringValidator.isEmpty(value)){
            if(value === '000'){
                throw Error('FORM.SELECTS.VALIDATOR.DOCUMENTTYPE-EMPTY');
            }
        } catch (error) {
            var errorMessage=this.localeService.getMessage(error.message);
            this.handleValidator(errorMessage);
            this.onValidate(false, errorMessage);
            return false;
        }
        this.onValidate(true);
        return true;
    }
    handleValidator(message){
        DOMHelper.addClass(this.container,'invalid-field');
    }
    getRawValue(){
        var me=this,
            select=me.select,
            value=select.options[select.selectedIndex].value,
            rawValue=value;
        return rawValue;
    }
    getErrorDisplayer(){
        var me=this,
            errorDisplayer=me.errorDisplayer
        return errorDisplayer;
    }
}
const DEFAULT_CONFIG={
    selectors:{
        select: '[epago-identifier=document-type]',
        container: '[epago-container=field-document-type]',
        errorDisplayer: '[epago-identifier=error-displayer-field-documenttype]'
    }
}