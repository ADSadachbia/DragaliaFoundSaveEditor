import React, { useState, useContext } from 'react';
import { useSelector, useDispatch } from 'react-redux'; 
import { MappingContext } from '../../SaveEditor';

import { Grid, Autocomplete, TextField, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions,
  Button, Tooltip } from '@mui/material';

import { addJsonDataListObject, resetListObjectListField } from '../../../actions/JsonDataActions';

import ImageUtils from '../../../util/ImageUtils';
import DragaliaUtils from '../../../util/DragaliaUtils';
import JsonUtils from '../../../util/JsonUtils';

import notteWtfIcon from '../../../assets/icons/nottewtf.png';

import TalismanList_TalismanImage from './TalismanList_TalismanImage';

function TalismanList_TalismanCreator({
  onRemoveActiveTalisman, activeTalismanKeyId
}) {
  const dispatch = useDispatch();

  const TALISMAN_IMG_SIZE = 100;
  const ADV_IMG_SIZE = 40;
  const ABILITY_IMG_SIZE = 40;
  const TALISMAN_LIST_MAX_CAPACITY = 500;
  
  const adventurerMap = useContext(MappingContext).adventurerMap;
  const abilityMap = useContext(MappingContext).abilityMap;
  const portraitWyrmprintMap = useContext(MappingContext).portraitWyrmprintMap;

  const [activeFeaturedAdventurerMeta, setActiveFeaturedAdventurerMeta] = useState(adventurerMap[10150502]);
  const [activeAbility1Meta, setActiveAbilityId1] = useState(abilityMap[340000100]);
  const [activeAbility2Meta, setActiveAbilityId2] = useState(abilityMap[340000131]);
  const [activeAbility3Meta, setActiveAbilityId3] = useState(null);

  const talismanList = useSelector(state => state.jsonData.data.talisman_list);
  const partyList = useSelector(state => state.jsonData.data.party_list);

  const advImgSrc = activeFeaturedAdventurerMeta ? (ImageUtils.getAdventurerImage(
    activeFeaturedAdventurerMeta,
    ADV_IMG_SIZE
  )) : notteWtfIcon;

  const ability1ImgSrc = activeAbility1Meta ? (ImageUtils.getAbilityImage(
    activeAbility1Meta.AbilityIconName,
    ABILITY_IMG_SIZE
  )) : notteWtfIcon;

  const ability2ImgSrc = activeAbility2Meta ? (ImageUtils.getAbilityImage(
    activeAbility2Meta.AbilityIconName,
    ABILITY_IMG_SIZE
  )) : notteWtfIcon;

  const ability3ImgSrc = activeAbility3Meta ? (ImageUtils.getAbilityImage(
    activeAbility3Meta.AbilityIconName,
    ABILITY_IMG_SIZE
  )) : notteWtfIcon;

  const allAdventurerList = Object.values(adventurerMap);
  const allAdventurerNameList = allAdventurerList.map(adventurer => adventurer.FullName); 
  allAdventurerNameList.push('');

  const formatAbilityLabel = (ability) => {
    if (!ability) return '';
    let name = ability.Name || ability.GenericName || '(Unknown Ability)';
    name = name
      .replaceAll('{element_owner}', '')
      .replaceAll('{weapon_owner}', '')
      .replaceAll('{ability_val0}', String(ability.Val0 ?? 0))
      .replaceAll('{ability_val1}', String(ability.Val1 ?? 0))
      .replaceAll('{ability_val2}', String(ability.Val2 ?? 0))
      .replaceAll('{ability_shift0}', String(ability.Val0 ?? 0))
      .replaceAll('{ability_cond0}', String(ability.Val0 ?? 0));

    // Clean leftover empty owner markers like "()" "( & )" "(&)" or leading separators.
    name = name
      .replace(/\(\s*&\s*\)/g, '')
      .replace(/\(\s*\/\s*\)/g, '')
      .replace(/\(\s*\)/g, '')
      .replace(/^[\s&/\-]+/, '')
      .replace(/\s{2,}/g, ' ')
      .trim();

    return name;
  };

  const abilityOptions = [{ id: 0, label: 'None', meta: null }];
  Object.values(abilityMap)
    .filter(a => a && a.Id)
    .sort((a, b) => {
      const na = (a.GenericName || a.Name || '').localeCompare((b.GenericName || b.Name || ''));
      return na !== 0 ? na : a.Id - b.Id;
    })
    .forEach(a => abilityOptions.push({ id: a.Id, label: formatAbilityLabel(a), meta: a }));

  const getAbilityOptionById = (id) => {
    if (!id) return abilityOptions[0];
    return abilityOptions.find(option => option.id === id) || { id, label: `Unknown (${id})`, meta: abilityMap[id] || null };
  };

  const selectedAbility1 = getAbilityOptionById(activeAbility1Meta?.Id);
  const selectedAbility2 = getAbilityOptionById(activeAbility2Meta?.Id);
  const selectedAbility3 = getAbilityOptionById(activeAbility3Meta?.Id);

  let activeAbilityIds = [];
  if (activeAbility1Meta?.Id) activeAbilityIds.push(activeAbility1Meta.Id);
  if (activeAbility2Meta?.Id) activeAbilityIds.push(activeAbility2Meta.Id);
  if (activeAbility3Meta?.Id) activeAbilityIds.push(activeAbility3Meta.Id);

  const [isDeleteEquippedDialogOpen, setIsDeleteEquippedDialogOpen] = useState(false);

  const handleClose = () => {
    setIsDeleteEquippedDialogOpen(false);
  }

  const handleDeleteEquippedTalisman = () => {
    onRemoveActiveTalisman();
    dispatch(resetListObjectListField("party_list", "party_setting_list", "equip_talisman_key_id", activeTalismanKeyId));
  };

  // TODO: adventurer autocomplete should use id-name tuples
  const handleActiveAdventurerChange = (event, name) => {
    const activeAdventurerId = Object.values(adventurerMap)
      .find(adventurer => adventurer.FullName === name)?.IdLong;
    const activeAdventurerMeta = adventurerMap[activeAdventurerId];
    if (activeAdventurerMeta) setActiveFeaturedAdventurerMeta(activeAdventurerMeta);
  }

  const handleActiveAbility1Change = (event, option) => {
    setActiveAbilityId1(option?.meta || null);
  }

  const handleActiveAbility2Change = (event, option) => {
    setActiveAbilityId2(option?.meta || null);
  }

  const handleActiveAbility3Change = (event, option) => {
    setActiveAbilityId3(option?.meta || null);
  }

  const adventurerAutocomplete = () => {
    return (
      <Autocomplete
        options={allAdventurerNameList}
        value={activeFeaturedAdventurerMeta?.FullName || ''}
        onChange={handleActiveAdventurerChange}
        renderInput={(params) => (
          <TextField
            {...params}
            label="Featured Adventurer"
            InputProps={{
              ...params.InputProps,
              startAdornment: (
                <span style={{ display: 'inline-flex', marginRight: 8 }}>
                  <img 
                    src={advImgSrc} 
                    alt={activeFeaturedAdventurerMeta?.Name || 'Adventurer'} 
                    style={
                      { 
                        width: ADV_IMG_SIZE, 
                        height: ADV_IMG_SIZE
                      }
                    } 
                  />
                </span>
              ),
            }}
          />
        )}
      />
    );
  }

  const abilityAutocomplete = (label, selectedOption, onChange, imgSrc) => {
    return (
      <Autocomplete
          value={selectedOption}
          options={abilityOptions}
          getOptionLabel={(option) => option?.label || ''}
          isOptionEqualToValue={(option, value) => option?.id === value?.id}
          onChange={onChange}
          renderInput={(params) => (
            <TextField
              {...params}
              label={label}
              InputProps={{
                ...params.InputProps,
                startAdornment: (
                  <span style={{ display: 'inline-flex', marginRight: 8 }}>
                    <img 
                      src={imgSrc} 
                      alt={label} 
                      style={
                        { 
                          width: ABILITY_IMG_SIZE, 
                          height: ABILITY_IMG_SIZE
                        }
                      } 
                    />
                  </span>
                ),
              }}
            />)}
        />
    );
  }

  const handleAdd = () => {
    if (!activeFeaturedAdventurerMeta) return;
    const maybeTalismanMeta = Object.values(portraitWyrmprintMap)
      .find(portraitWyrmprintMeta => portraitWyrmprintMeta.CharaId === activeFeaturedAdventurerMeta.IdLong);
    if (!maybeTalismanMeta) {
      return;
    }
    const talismanId = maybeTalismanMeta.Id;
    const newTalisman = DragaliaUtils.getTalisman(
      talismanList,
      talismanId,
      activeAbility1Meta?.Id || 0,
      activeAbility2Meta?.Id || 0,
      activeAbility3Meta?.Id || 0,
      0,
      0,
      null
    );
    dispatch(addJsonDataListObject("talisman_list", newTalisman));
  }

  const handleRemove = () => {
    const isEquipped = JsonUtils.getTalismanEquippedParty(partyList, activeTalismanKeyId) != -1;
    if (isEquipped) {
      setIsDeleteEquippedDialogOpen(true);
    } else {
      onRemoveActiveTalisman();
    }
  }

  const commonButtonProps = {
    variant: 'contained',
    style: { backgroundColor: '#7a62f0' },
    sx: { 
      textTransform: 'none',
      color: 'white',
      '&.Mui-disabled': {
        color: 'white',
        opacity: 0.5
      }
    }
  }

  return (
    <Grid container spacing={2} alignItems="stretch">
      <Grid item xs={12} lg={6} style={{ display: 'flex', flexDirection: 'column' }}>
        <fieldset style={{ flex: 1 }}>
          <legend>Template Wyrmprint</legend>
          <Grid container direction="column" spacing={2}>
            <Grid item>
              <TalismanList_TalismanImage
                adventurerId={activeFeaturedAdventurerMeta.IdLong}
                abilityIds={activeAbilityIds}
                isUsed={false}
                imageSize={TALISMAN_IMG_SIZE}
              />
            </Grid>
            <Grid item>
              {adventurerAutocomplete()}
            </Grid>
            <Grid item>
              {abilityAutocomplete('Ability 1', selectedAbility1, handleActiveAbility1Change, ability1ImgSrc)}
            </Grid>
            <Grid item>
              {abilityAutocomplete('Ability 2', selectedAbility2, handleActiveAbility2Change, ability2ImgSrc)}
            </Grid>
            <Grid item>
              {abilityAutocomplete('Ability 3 (optional)', selectedAbility3, handleActiveAbility3Change, ability3ImgSrc)}
            </Grid>
          </Grid>
        </fieldset>
      </Grid>
      <Grid item xs={12} lg={6} style={{ display: 'flex', flexDirection: 'column' }}>
        <fieldset style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <legend>Wyrmprint Options</legend>
          <Grid container direction="column" spacing={2} style={{ flex: 1 }}>
            <Tooltip 
              title={talismanList.length >= TALISMAN_LIST_MAX_CAPACITY ? "Wyrmprint inventory is full." : ""}
              disableHoverListener={talismanList.length < TALISMAN_LIST_MAX_CAPACITY}
            >
              <span> {/* Tooltip does not work with disabled buttons, so we wrap the button in a span */}
                <Button 
                  key="add" 
                  onClick={() => handleAdd()} 
                  {...commonButtonProps}
                  disabled={talismanList.length >= TALISMAN_LIST_MAX_CAPACITY}
                  style={{ marginTop: '64px', backgroundColor: '#7a62f0' }}
                >
                  Add Template Wyrmprint
                </Button>
              </span>
            </Tooltip>
          </Grid>
          <Grid item style={{ flex: 1 }}>
            <Button 
              key="remove" 
              onClick={() => handleRemove()} 
              {...commonButtonProps}
              disabled={activeTalismanKeyId === null}
              style={{ marginTop: '80px', backgroundColor: '#7a62f0' }}
            >
              Remove Selected Wyrmprint
            </Button>
          </Grid>
        </fieldset>
      </Grid>
      <Dialog open={isDeleteEquippedDialogOpen} onClose={handleClose}>
        <DialogTitle>{"Confirm Action"}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This Wyrmprint is currently equipped. Deleting it will unequip it from all adventurers.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={() => { 
            handleClose();
            handleDeleteEquippedTalisman();
          }}>Confirm</Button>
        </DialogActions>
      </Dialog>
    </Grid>
  );
}

export default TalismanList_TalismanCreator;