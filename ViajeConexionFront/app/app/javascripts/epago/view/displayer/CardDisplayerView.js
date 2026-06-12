import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";
import CardBrandsSnippet from "../../snippet/CardBrandsSnippet";

export default class CardDisplayerView {

    constructor(config) {
        this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
        if(this.config.paymentForm){
            this.paymentForm = config.paymentForm;
            this.localeService=this.paymentForm.localeService;
        }else{
            throw Error('CardDisplayerView paymentForm is required in config parameter');
        }

        this.viewerEl = DOMHelper.querySingleElement(
            this.paymentForm.formElement,
            this.config.selectors.cardViewContainer
        );
        if(!this.config.brands){
            throw Error('CardDisplayerView brands is required in config parameter');
        }
        this.elements = {};
        this.initializer();
    }

    initializer(){
        this.bindElement('cardNumberValue');
        this.bindElement('expirationDateValue');
        this.bindElement('cardHolderNameValue');
        this.bindElement('securityCodeValue');
        this.bindElement('securityCodeFrontValue');
        this.initCardBrands();
        
    }
    initCardBrands(){
        var cardBrandsContainer = DOMHelper.querySingleElement(
            this.viewerEl,
            this.config.selectors.cardBrands
        );
        if(cardBrandsContainer){
            this.cardBrands = new CardBrandsSnippet({
                el: cardBrandsContainer,
                accept: this.config.brands
            });
        }
    }
    clearSelecteds(){
        DOMHelper.removeClass(this.elements.cardNumberValue,'selected');
        DOMHelper.removeClass(this.elements.expirationDateValue,'selected');
        DOMHelper.removeClass(this.elements.cardHolderNameValue,'selected');
        DOMHelper.removeClass(this.elements.securityCodeValue,'selected');
        DOMHelper.removeClass(this.elements.securityCodeFrontValue,'selected');
        DOMHelper.removeClass(this.viewerEl,'reverse');
    }
    selectCardNumber(state){
       this.clearSelecteds();
        if(state){
            DOMHelper.addClass(this.elements.cardNumberValue,'selected');
        }       
    }
    selectExpirationDate(state){
       this.clearSelecteds();
        if(state){
            DOMHelper.addClass(this.elements.expirationDateValue,'selected');
        }
    }
    selectSecurityCode(state){
        this.clearSelecteds();
        if(state){
            if(!this.isAmex()){
                
                DOMHelper.addClass(this.elements.securityCodeValue,'selected');
                DOMHelper.addClass(this.viewerEl,'reverse');
            }else{
                DOMHelper.addClass(this.elements.securityCodeFrontValue,'selected');
            }
        }
    }
    selectCardholderName(state){
        this.clearSelecteds();
        if(state){
            DOMHelper.addClass(this.elements.cardHolderNameValue,'selected');
        }
    }
    bindElement(elementIdentifier){
        var element = DOMHelper.querySingleElement(
            this.viewerEl,
            this.config.selectors[elementIdentifier]
        );
        if(element){
            this.elements[elementIdentifier]=element;
        }
    }
    setBrands(dataBrands){
        this.brands=dataBrands;
        this.viewerEl.className='';
        this.cardBrands.refresh(this.brands);
        if(dataBrands.length==1){
            this.viewerEl.className=dataBrands[0];
        }
    }
    isAmex(){
        if(this.brands&&this.brands.length==1&&this.brands[0]==='AMEX'){
            return true;
        }else{
            return false;
        }
    }
    setCardNumberValue(value){
        var newValue='**** **** **** ****';
        if(value&&value.length>0){
            newValue=value;
        }
        DOMHelper.clearElement(this.elements.cardNumberValue);
        DOMHelper.appendNode(this.elements.cardNumberValue,newValue);
    }
    setCardholderNameValue(value){
        var newValue=this.localeService.getMessage('CARDVIEWER.INITIAL.CARDHOLDERNAME');
        if(value&&value.length>0){
            newValue=value;
        }
        DOMHelper.clearElement(this.elements.cardHolderNameValue);
        DOMHelper.appendNode(this.elements.cardHolderNameValue,newValue);
    }
    setExpirationDateValue(value){
        var newValue='••/••';
        if(value&&value.length>0){
            newValue=value;
        }
        DOMHelper.clearElement(this.elements.expirationDateValue);
        DOMHelper.appendNode(this.elements.expirationDateValue,newValue);
    }
    setSecurityCodeValue(value){
        var newValue='***';
        if(!this.isAmex()){
            newValue='****';
        }

        if(value&&value.length>0){
            newValue=value;
        }
        DOMHelper.clearElement(this.elements.securityCodeValue);
        DOMHelper.clearElement(this.elements.securityCodeFrontValue);
        DOMHelper.appendNode(this.elements.securityCodeValue,newValue);
        DOMHelper.appendNode(this.elements.securityCodeFrontValue,newValue);
    }
}
const DEFAULT_CONFIG={
    selectors:{
        cardViewContainer: '[epago-identifier=card-viewer]',
        cardNumberValue: '[epago-identifier=cardnumber-value]',
        expirationDateValue: '[epago-identifier=expirationdate-value]',
        cardHolderNameValue: '[epago-identifier=cardholdername-value]',
        securityCodeValue: '[epago-identifier=securitycode-value]',
        securityCodeFrontValue: '[epago-identifier=securitycode-front-value]',
        cardBrands: '[epago-identifier=card-brands]'
    }
}
