"""Read-only R2 publication audit. Run with Python 3.11+ after building dist."""
import argparse
from copy import deepcopy
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MASTER = Path("E:/Project/3dgs-studio/outputs/hvac_20261215")
UNITS = {'CH-B1-02': ('centrifugal', 'HY-02'), 'CH-B1-04': ('screw', 'HY-03')}
ROLES = {'glb', 'completion', 'viewer', 'observed', 'enhanced-glb'}


def need(condition, reason):
    if not condition:
        raise ValueError(reason)


def index(rows):
    result = {r['id']: r for r in rows}
    need(len(result) == len(rows), 'duplicate ID')
    return result


def read(path):
    return json.loads(path.read_bytes())


def digest(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def course_check(course, units, files):
    assets = index(units['CH-B1-02']['assets3d'])
    need(course['device'] == 'CH-B1-02', 'course equipment')
    need(course['meshHash'] == assets['glb']['sha256'], 'course mesh')
    need(course['completionHash'] == assets['completion']['sha256'], 'course completion')
    need(course['manufacturerModel'] is None, 'unsupported exact model')
    ports = {'ECW': 'signed', 'LCW': 'signed', 'ECDW': 'traced', 'LCDW': 'inferred'}
    areas = dict.fromkeys(('compressor', 'evap', 'cond', 'evapWater', 'condWater', 'motor'), 'assembly')
    areas.update(panel='visiblePanel', oil='context', bearing='context')
    for key, levels, why in [('ports', ports, 'port precision'), ('areas', areas, 'area precision')]:
        need({k: v['precision'] for k, v in course[key].items()} == levels, why)
    points = index(course['points'])
    need(len(points) == 75 and len(course['photos']) == 9 and len(course['fieldFrames']) == 8,
         'course evidence counts')
    for point in points.values():
        need(point['probe'] is None and not {'anchor', 'surface', 'probeXYZ'} & point.keys(),
             'probe evidence '+point['id'])
        if 'port' in point:
            need(course['ports'][point['port']]['zone'] == point['zone'], 'port zone')
    for name, port in course['ports'].items():
        need(points[port['field']]['port'] == name, 'port field '+name)
        need(set(port['frames']) <= course['fieldFrames'].keys(), 'missing field frame')
    for rows, tag in [(course['photos'], 'previewSha256'), (course['fieldFrames'].values(), 'sha256')]:
        for record in rows:
            need(files.get('lesson/'+record['file']) == record[tag], 'course attachment '+record['file'])


def audit(master):
    manifest = master/'architecture/manifest.v2.json'
    evidence = read(master/'architecture/validation.json')
    need(digest(manifest) == evidence['manifestSha256'], 'master validation mismatch')
    main = read(manifest)
    source = index(main['instances'])
    catalog = read(master/'catalog.json')
    serialized = json.dumps(catalog, sort_keys=True, ensure_ascii=False, allow_nan=False, separators=(',', ':'))
    need(hashlib.sha256(serialized.encode()).hexdigest() == main['catalogSha256'], 'catalog hash')
    original = index(catalog['instances'])
    need(main['version'] == '2.0' and source.keys() == original.keys() == UNITS.keys(), 'master IDs')
    lesson = read(master/'lesson/course.json')
    embedded = (master/'lesson/course.js').read_text(encoding='utf8').strip()
    need(json.loads(embedded.removeprefix('window.COURSE=').removesuffix(';')) == lesson, 'embedded course')
    deps = read(master/'qa/lesson/dependencies.json')['dependencies']
    extra = read(master/'qa/r2/extended_validation.json')
    need(digest(master/'architecture/proof4k/index.json') == evidence['verifiedFiles']['architecture/proof4k/index.json'], '4K evidence hash')
    proof = read(master/'architecture/proof4k/index.json')['crops']
    crops = {(p['instanceId'], p['annotationId']): p for p in proof}
    need(len(crops) == len(proof) == 12, '4K evidence incomplete')
    for uid, ref in source.items():
        need(ref['revision'] == evidence['instances'][uid]['revision'], 'revision '+uid)
        need(all(ref[k] == v for k,v in original[uid].items()), 'catalog mismatch '+uid)
        print(uid, ref['revision'], ref['glbSha256'])

    def bindings(study, course):
        units = index(study['units'])
        files = study['files']
        need(study['version'] == 1 and units.keys() == UNITS.keys(), 'study version or IDs')
        need(study['diagrams'] == catalog['diagrams'], 'diagram mismatch')
        diagrams = index(study['diagrams'])
        for uid, unit in units.items():
            ref = source[uid]
            slug, kind = UNITS[uid]
            need(unit['slug'] == ref['slug'] == slug and ref['equipmentId'] == kind, 'equipment binding '+uid)
            need(unit['revision'] == ref['revision'], 'wrong revision '+uid)
            need(unit['internal'] == [], 'unobserved internals '+uid)
            need(unit['manufacturerModel'] is None and unit['metric'] is False, 'unsupported model or scale')
            assets = index(unit['assets3d'])
            need(assets.keys() == ROLES, 'asset roles '+uid)
            for key, asset in assets.items():
                path = asset['path']
                need(path.startswith(slug+'/') and asset == index(ref['assets3d'])[key]
                     and files.get(path) == asset['sha256'], 'attachment hash '+path)
            need(unit['glbSha256'] == ref['glbSha256'] == assets['glb']['sha256']
                 and unit['faces'] == ref['faces'], 'mesh binding '+uid)
            scan = unit['scan']
            need(scan['total'] == extra[slug][slug+'_enhanced.glb']['triangles']
                 and scan['total'] == ref['faces'] + scan['patch']
                 and scan['registered'] == sum(ref['capture']['audit']['registered'].values())
                 and scan['mean'] == ref['capture']['audit']['mean'], 'scan statistics '+slug)
            cameras = index(unit['cameraPresets'])
            need(cameras == index(ref['cameraPresets']), 'camera drift '+uid)
            annotations = index(unit['annotations'])
            for key, row in annotations.items():
                camera = cameras[row['presetId']]
                if row['evidence'] == 'reference':
                    need(row['anchor'] is None and 'surface' not in row, 'reference coordinates '+key)
                    need(diagrams[row['assetId']]['path'] in files, 'missing diagram '+key)
                else:
                    need(row['evidence'] == 'observed' and camera['target'] == row['anchor'],
                         'annotation drift '+key)
                    field, crop = row['field'], crops[uid,key]
                    need(crop['frame'] == field['frame'] and files.get(crop['path']) == crop['sha256']
                         and field['path'] in files and field['aligned']['path'] in files, 'capture '+key)
            need(annotations == index(ref['annotations']), 'annotation drift '+uid)
        need(study['course'] == course['version'] == '1.2.0', 'course version')
        course_check(course, units, files)
        need(course == lesson, 'course drift')
        for path, item in deps.items():
            need(files.get(path) == item['sha256'], 'lesson dependency '+path)

    folders = [ROOT/k/'field-study' for k in ('public','dist')]
    study = read(folders[0]/'study.json')
    for folder in folders:
        pack = read(folder/'study.json')
        bindings(pack, read(folder/'lesson/course.json'))
        need(pack == study, 'different study.json in '+str(folder))
    files = study['files']
    need(len(files) == 86, 'expected 86 R2 attachments')
    for slug, _ in UNITS.values():
        need(slug+'/preview.jpg' in files, 'missing preview '+slug)
    for name, signature in files.items():
        need(extra['web'].get(name, signature) == signature, 'web evidence '+name)
        need(not Path(name).is_absolute() and '..' not in Path(name).parts, name)
        need(evidence['verifiedFiles'].get(name, signature) == signature, 'master evidence '+name)
        for base in [master, *folders]:
            path = (base/name).resolve()
            need(path.is_relative_to(base.resolve()) and digest(path) == signature, 'SHA-256 mismatch '+str(path))
    for slug, _ in UNITS.values():
        need(len({digest(f/slug/'thumb.webp') for f in folders}) == 1, 'thumbnail '+slug)
    print('PASS 86 attachments across master/public/dist, both thumbnails, 12 observed anchors, 75 readings')
    negative_tests(study, lesson, bindings)


def negative_tests(study, course, check):
    # Corrupt one isolated copy at a time. Require the intended diagnostic.
    examples = [
        ('wrong revision', lambda u,c: u.update(revision='old')),
        ('mesh binding', lambda u,c: u.update(glbSha256='0'*64)),
        ('attachment hash', lambda u,c: u['assets3d'][0].update(sha256='0'*64)),
        ('equipment binding', lambda u,c: u.update(slug='screw')),
        ('annotation drift', lambda u,c: u['annotations'][0].update(anchor=[0,0,0])),
        ('scan statistics', lambda u,c: u['scan'].update(total=1)),
        ('camera drift', lambda u,c: u['cameraPresets'][0].update(fov=55)),
        ('reference coordinates', lambda u,c: u['annotations'][-1].update(anchor=[0,0,0])),
        ('unobserved internals', lambda u,c: u.update(internal=['impeller'])),
        ('course equipment', lambda u,c: c.update(device='CH-B1-04')),
        ('course mesh', lambda u,c: c.update(meshHash='0'*64)),
        ('course completion', lambda u,c: c.update(completionHash='0'*64)),
        ('probe evidence', lambda u,c: c['points'][0].update(probe=[1,2,3])),
        ('port precision', lambda u,c: c['ports']['LCDW'].update(precision='signed')),
        ('area precision', lambda u,c: c['areas']['motor'].update(precision='probe')),
        ('course attachment', lambda u,c: c['photos'][0].update(previewSha256='0'*64)),
    ]
    for reason, mutate in examples:
        pack, lesson = deepcopy(study), deepcopy(course)
        mutate(index(pack['units'])['CH-B1-02'], lesson)
        try:
            check(pack, lesson)
        except ValueError as error:
            if reason not in str(error):
                raise
        else:
            raise ValueError('Negative test accepted: '+reason)
    print(f'PASS {len(examples)} isolated negative tests')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('master', nargs='?', type=Path, default=MASTER)
    audit(parser.parse_args().master)
